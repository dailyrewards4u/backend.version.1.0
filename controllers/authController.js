import User from "../models/User.js";
import Notification from "../models/Notification.js";
import Transaction from "../models/Transaction.js";
import { signToken, sendTokenCookie, genReferralCode } from "../utils/token.js";
import { generateCaptcha, verifyCaptcha } from "../utils/captcha.js";

const publicUser = (u) => ({
  id: u._id,
  fullName: u.fullName,
  email: u.email,
  phone: u.phone,
  dob: u.dob,
  avatar: u.avatar,
  points: u.points,
  todayPoints: u.todayPoints,
  tasksCompleted: u.tasksCompleted,
  walletBalance: u.walletBalance,
  totalEarnings: u.totalEarnings,
  withdrawnAmount: u.withdrawnAmount,
  pendingAmount: u.pendingAmount,
  streak: u.streak,
  referralCode: u.referralCode,
  socialFollowed: u.socialFollowed,
  settings: u.settings,
  role: u.role,
  createdAt: u.createdAt,
});

// GET /api/auth/captcha
export const getCaptcha = (req, res) => {
  const { data, token } = generateCaptcha();
  res.json({ image: data, captchaToken: token });
};

// POST /api/auth/register
export const register = async (req, res) => {
  const { fullName, email, password, referralCode, captchaToken, captchaAnswer } = req.body;

  if (!verifyCaptcha(captchaToken, captchaAnswer)) {
    return res.status(400).json({ message: "Invalid or expired captcha. Please try again." });
  }
  if (!fullName || !email || !password) {
    return res.status(400).json({ message: "All fields are required" });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: "Password must be at least 6 characters" });
  }

  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) return res.status(409).json({ message: "Email already registered" });

  let referrer = null;
  if (referralCode) {
    referrer = await User.findOne({ referralCode: referralCode.trim() });
  }

  // generate a unique referral code
  let code;
  do {
    code = genReferralCode(fullName);
  } while (await User.findOne({ referralCode: code }));

  const user = await User.create({
    fullName,
    email: email.toLowerCase(),
    password,
    referralCode: code,
    referredBy: referrer?._id || null,
  });

  await Notification.create({
    user: user._id,
    title: "Welcome to dailyrewards4u! Start earning today.",
    icon: "fa-gift",
    color: "#8b2fe0",
  });

  // reward the referrer
  if (referrer) {
    referrer.points += 50;
    referrer.totalEarnings += 0;
    await referrer.save();
    await Transaction.create({
      user: referrer._id,
      description: `Referral Bonus — ${user.fullName} joined`,
      type: "earned",
      points: 50,
    });
    await Notification.create({
      user: referrer._id,
      title: `${user.fullName} joined using your referral code`,
      icon: "fa-user",
      color: "#1e88e5",
    });
  }

  const token = signToken(user._id);
  sendTokenCookie(res, token);
  res.status(201).json({ token, user: publicUser(user) });
};

// POST /api/auth/login
export const login = async (req, res) => {
  const { email, password, captchaToken, captchaAnswer } = req.body;

  if (!verifyCaptcha(captchaToken, captchaAnswer)) {
    return res.status(400).json({ message: "Invalid or expired captcha. Please try again." });
  }
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const user = await User.findOne({ email: email.toLowerCase() }).select("+password");
  if (!user || !(await user.matchPassword(password))) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  const token = signToken(user._id);
  sendTokenCookie(res, token);
  res.json({ token, user: publicUser(user) });
};

// POST /api/auth/logout
export const logout = (req, res) => {
  res.clearCookie("token");
  res.json({ message: "Logged out" });
};

// GET /api/auth/me
export const me = async (req, res) => {
  res.json({ user: publicUser(req.user) });
};

export { publicUser };
