import User from "../models/User.js";
import Reward from "../models/Reward.js";
import Redemption from "../models/Redemption.js";
import Transaction from "../models/Transaction.js";
import Notification from "../models/Notification.js";

// GET /api/rewards
export const listRewards = async (req, res) => {
  const rewards = await Reward.find({ active: true }).sort({ cost: -1 });
  res.json(rewards);
};

// GET /api/rewards/top
export const topRewards = async (req, res) => {
  const rewards = await Reward.find({ active: true }).sort({ cost: -1 }).limit(4);
  res.json(rewards);
};

// POST /api/rewards/:id/redeem
export const redeem = async (req, res) => {
  const reward = await Reward.findById(req.params.id);
  if (!reward || !reward.active) return res.status(404).json({ message: "Reward not available" });

  const u = await User.findById(req.user._id);
  if (u.points < reward.cost) {
    return res.status(400).json({ message: "Not enough points to redeem this reward" });
  }

  u.points -= reward.cost;
  await u.save();

  const redemption = await Redemption.create({
    user: u._id,
    reward: reward._id,
    rewardName: reward.name,
    pointsUsed: reward.cost,
    status: "processing",
  });

  await Transaction.create({
    user: u._id,
    description: `Redeemed: ${reward.name}`,
    type: "redeemed",
    points: -reward.cost,
  });
  await Notification.create({
    user: u._id,
    title: `Redeemed ${reward.name} (-${reward.cost} pts)`,
    icon: "fa-gift",
    color: "#e53935",
  });

  res.status(201).json({ message: "Reward redeemed", redemption, points: u.points });
};

// GET /api/rewards/history
export const redemptionHistory = async (req, res) => {
  const history = await Redemption.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json(history);
};
