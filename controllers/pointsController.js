import User from "../models/User.js";
import Transaction from "../models/Transaction.js";
import Offer from "../models/Offer.js";
import Notification from "../models/Notification.js";
import { dayKey, isSameDay, isYesterday } from "../utils/date.js";

const CHECKIN_REWARDS = [10, 15, 20, 25, 35, 40, 50];

// GET /api/points/checkin-status
export const checkinStatus = async (req, res) => {
  const u = req.user;
  const checkedToday = u.lastCheckIn ? isSameDay(u.lastCheckIn, new Date()) : false;
  const currentDay = Math.min(u.streak, 7) || 0;
  const days = CHECKIN_REWARDS.map((pts, i) => {
    const dayNum = i + 1;
    let state = "locked";
    if (dayNum <= currentDay) state = "done";
    if (dayNum === currentDay + 1 && !checkedToday) state = "today";
    if (checkedToday && dayNum === currentDay) state = "today";
    return { day: dayNum, points: pts, state };
  });
  res.json({ streak: u.streak, checkedToday, days });
};

// POST /api/points/checkin
export const checkin = async (req, res) => {
  const u = await User.findById(req.user._id);
  if (u.lastCheckIn && isSameDay(u.lastCheckIn, new Date())) {
    return res.status(400).json({ message: "Already checked in today" });
  }
  // continue or reset streak
  if (u.lastCheckIn && isYesterday(u.lastCheckIn)) {
    u.streak = Math.min(u.streak + 1, 7);
  } else {
    u.streak = 1;
  }
  if (u.streak > 7) u.streak = 1; // wrap weekly cycle

  const reward = CHECKIN_REWARDS[u.streak - 1] || 10;
  u.points += reward;
  u.todayPoints += reward;
  u.totalEarnings += 0;
  u.lastCheckIn = new Date();
  await u.save();

  await Transaction.create({
    user: u._id,
    description: `Daily Check-in — Day ${u.streak}`,
    type: "earned",
    points: reward,
  });
  await Notification.create({
    user: u._id,
    title: `Daily check-in complete! +${reward} points`,
    icon: "fa-calendar-check",
    color: "#8b2fe0",
  });

  res.json({ message: "Checked in", reward, streak: u.streak, points: u.points });
};

// GET /api/points/offers
export const listOffers = async (req, res) => {
  const offers = await Offer.find().sort({ createdAt: 1 });
  res.json(offers);
};

// POST /api/points/earn  { source, points, description }
export const earn = async (req, res) => {
  const { source = "activity", points, description } = req.body;
  const amount = Number(points);
  if (!amount || amount <= 0) return res.status(400).json({ message: "Invalid points amount" });

  const u = await User.findById(req.user._id);
  u.points += amount;
  u.todayPoints += amount;
  await u.save();

  await Transaction.create({
    user: u._id,
    description: description || `Earned via ${source}`,
    type: "earned",
    points: amount,
  });

  res.json({ message: "Points earned", points: u.points, todayPoints: u.todayPoints });
};
