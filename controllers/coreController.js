import User from "../models/User.js";
import Transaction from "../models/Transaction.js";
import Notification from "../models/Notification.js";
import Redemption from "../models/Redemption.js";

/* ----------------------------- REFERRALS ----------------------------- */
// GET /api/referrals
export const referralOverview = async (req, res) => {
  const referred = await User.find({ referredBy: req.user._id })
    .select("fullName createdAt")
    .sort({ createdAt: -1 });

  const list = referred.map((r) => ({
    name: r.fullName,
    joined: r.createdAt,
    status: "active",
    pointsEarned: 50,
  }));

  const total = list.length;
  const pointsEarned = total * 50;

  res.json({
    referralCode: req.user.referralCode,
    stats: {
      total,
      pointsEarned,
      pending: 0,
      conversionRate: total ? Math.min(100, 60 + total) : 0,
    },
    referrals: list,
  });
};

/* ------------------------------- WALLET ------------------------------ */
// GET /api/wallet
export const walletOverview = async (req, res) => {
  const u = req.user;
  res.json({
    balance: u.walletBalance,
    totalEarnings: u.totalEarnings,
    withdrawnAmount: u.withdrawnAmount,
    pendingAmount: u.pendingAmount,
    paymentMethods: u.paymentMethods,
  });
};

// POST /api/wallet/withdraw  { amount, method }
export const withdraw = async (req, res) => {
  const amount = Number(req.body.amount);
  const method = req.body.method || "UPI";
  if (!amount || amount <= 0) return res.status(400).json({ message: "Invalid amount" });

  const u = await User.findById(req.user._id);
  if (amount > u.walletBalance) {
    return res.status(400).json({ message: "Insufficient wallet balance" });
  }

  u.walletBalance -= amount;
  u.pendingAmount += amount;
  await u.save();

  await Transaction.create({
    user: u._id,
    description: `Withdrawal to ${method}`,
    type: "withdrawal",
    amount: -amount,
  });
  await Notification.create({
    user: u._id,
    title: `Withdrawal of ₹${amount.toFixed(2)} requested`,
    icon: "fa-credit-card",
    color: "#e53935",
  });

  res.json({ message: "Withdrawal requested", balance: u.walletBalance, pending: u.pendingAmount });
};

// POST /api/wallet/payment-method  { type, label }
export const addPaymentMethod = async (req, res) => {
  const { type, label } = req.body;
  if (!type || !label) return res.status(400).json({ message: "type and label required" });
  const u = await User.findById(req.user._id);
  const isFirst = u.paymentMethods.length === 0;
  u.paymentMethods.push({ type, label, isDefault: isFirst });
  await u.save();
  res.status(201).json({ paymentMethods: u.paymentMethods });
};

/* --------------------------- TRANSACTIONS ---------------------------- */
// GET /api/transactions?type=earned|redeemed|withdrawal
export const listTransactions = async (req, res) => {
  const filter = { user: req.user._id };
  if (req.query.type && req.query.type !== "all") filter.type = req.query.type;
  const txns = await Transaction.find(filter).sort({ createdAt: -1 }).limit(200);
  res.json(txns);
};

/* ------------------------------ HISTORY ------------------------------ */
// GET /api/history  (recent activity feed = transactions)
export const history = async (req, res) => {
  const txns = await Transaction.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(50);
  res.json(txns);
};

/* --------------------------- NOTIFICATIONS --------------------------- */
// GET /api/notifications
export const listNotifications = async (req, res) => {
  const notes = await Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(50);
  res.json(notes);
};

// PATCH /api/notifications/read-all
export const markAllRead = async (req, res) => {
  await Notification.updateMany({ user: req.user._id, read: false }, { read: true });
  res.json({ message: "All marked read" });
};

/* ------------------------------ SOCIAL ------------------------------- */
const PLATFORMS = ["facebook", "instagram", "youtube", "telegram", "twitter", "linkedin"];
// POST /api/social/follow  { platform }
export const followPlatform = async (req, res) => {
  const platform = String(req.body.platform || "").toLowerCase();
  if (!PLATFORMS.includes(platform)) {
    return res.status(400).json({ message: "Unknown platform" });
  }
  const u = await User.findById(req.user._id);
  if (u.socialFollowed.includes(platform)) {
    return res.status(400).json({ message: "Already following" });
  }
  u.socialFollowed.push(platform);
  u.points += 10;
  u.todayPoints += 10;

  let bonusAwarded = false;
  if (u.socialFollowed.length === PLATFORMS.length) {
    u.points += 50;
    bonusAwarded = true;
  }
  await u.save();

  await Transaction.create({
    user: u._id,
    description: `Followed ${platform} (+10 pts)${bonusAwarded ? " + 50 all-platforms bonus" : ""}`,
    type: "earned",
    points: bonusAwarded ? 60 : 10,
  });

  res.json({
    message: "Followed",
    followed: u.socialFollowed,
    points: u.points,
    bonusAwarded,
  });
};

/* ------------------------------ PROFILE ------------------------------ */
// PUT /api/profile
export const updateProfile = async (req, res) => {
  const { fullName, phone, dob, avatar } = req.body;
  const u = await User.findById(req.user._id);
  if (fullName) u.fullName = fullName;
  if (phone !== undefined) u.phone = phone;
  if (dob !== undefined) u.dob = dob;
  if (avatar !== undefined) u.avatar = avatar;
  await u.save();
  res.json({ message: "Profile updated" });
};

// PUT /api/profile/settings
export const updateSettings = async (req, res) => {
  const u = await User.findById(req.user._id);
  u.settings = { ...u.settings.toObject(), ...req.body };
  await u.save();
  res.json({ message: "Settings updated", settings: u.settings });
};

// GET /api/profile/stats
export const profileStats = async (req, res) => {
  const u = req.user;
  res.json({
    points: u.points,
    referrals: await User.countDocuments({ referredBy: u._id }),
    tasksCompleted: u.tasksCompleted,
    streak: u.streak,
  });
};

/* ----------------------------- DASHBOARD ----------------------------- */
// GET /api/dashboard
export const dashboard = async (req, res) => {
  const u = req.user;
  const referrals = await User.countDocuments({ referredBy: u._id });
  const recent = await Transaction.find({ user: u._id }).sort({ createdAt: -1 }).limit(4);

  res.json({
    user: { fullName: u.fullName },
    stats: {
      totalPoints: u.points,
      todayPoints: u.todayPoints,
      tasksCompleted: u.tasksCompleted,
      referrals,
    },
    wallet: {
      balance: u.walletBalance,
      totalEarnings: u.totalEarnings,
      withdrawnAmount: u.withdrawnAmount,
      pendingAmount: u.pendingAmount,
    },
    recentActivity: recent,
    socialFollowed: u.socialFollowed,
  });
};
