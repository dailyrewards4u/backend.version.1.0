import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import User from "../models/User.js";
import Reward from "../models/Reward.js";
import Task from "../models/Task.js";
import Offer from "../models/Offer.js";
import Transaction from "../models/Transaction.js";
import Notification from "../models/Notification.js";
import { genReferralCode } from "../utils/token.js";

const run = async () => {
  await connectDB();

  await Promise.all([
    User.deleteMany({}),
    Reward.deleteMany({}),
    Task.deleteMany({}),
    Offer.deleteMany({}),
    Transaction.deleteMany({}),
    Notification.deleteMany({}),
  ]);

  // Rewards (match dashboard top rewards)
  await Reward.insertMany([
    { name: "Amazon Voucher", subtitle: "₹500 voucher", cost: 500, iconText: "a", iconBg: "#000" },
    { name: "Flipkart Voucher", subtitle: "₹450 voucher", cost: 450, iconText: "F", iconBg: "#1976d2" },
    { name: "Google Play", subtitle: "₹400 gift code", cost: 400, iconText: "▶", iconBg: "#ffffff" },
    { name: "Paytm Cash", subtitle: "₹300 wallet credit", cost: 300, iconText: "₹", iconBg: "#00bcd4" },
  ]);

  // Daily checklist tasks
  await Task.insertMany([
    { key: "daily-checkin", title: "Daily Check-in", description: "Open the app and check in", reward: 25, order: 1 },
    { key: "watch-video", title: "Watch 1 video", description: "Any video from Earn Points", reward: 15, order: 2 },
    { key: "visit-rewards", title: "Visit Rewards page", description: "Browse available rewards", reward: 5, order: 3 },
    { key: "complete-survey", title: "Complete 1 survey", description: "Any survey from Earn Points", reward: 25, order: 4 },
    { key: "follow-social", title: "Follow 1 social platform", description: "Facebook, Instagram, X, etc.", reward: 10, order: 5 },
  ]);

  // Earn-points offers
  await Offer.insertMany([
    { title: "Sign up for FreshCart", type: "App Install", reward: 120, status: "active" },
    { title: "Daily News Quiz", type: "Survey", reward: 25, status: "active" },
    { title: "Watch: Top 10 Gadgets 2026", type: "Video", reward: 15, status: "active" },
    { title: "Fitness Tracker Beta Test", type: "Trial", reward: 200, status: "limited" },
  ]);

  // Demo admin user matching the mockups
  const admin = await User.create({
    fullName: "Admin Kumar",
    email: "admin@dailyrewards4u.com",
    password: "password123",
    phone: "+91 98765 43210",
    dob: "14 Mar 1994",
    points: 2450,
    todayPoints: 120,
    tasksCompleted: 8,
    walletBalance: 560,
    totalEarnings: 1250,
    withdrawnAmount: 690,
    pendingAmount: 0,
    streak: 5,
    referralCode: genReferralCode("Admin"),
    socialFollowed: ["telegram", "twitter", "linkedin"],
    paymentMethods: [
      { type: "UPI", label: "UPI — admin@upi", isDefault: true },
      { type: "Bank", label: "HDFC Bank ****4521", isDefault: false },
    ],
    role: "admin",
  });

  await Transaction.insertMany([
    { user: admin._id, description: "Daily Check-in Bonus", type: "earned", points: 25 },
    { user: admin._id, description: "Completed Task: Watch Video", type: "earned", points: 15 },
    { user: admin._id, description: "Referral Bonus — Sneha Kapoor", type: "earned", points: 50 },
    { user: admin._id, description: "Redeemed: Amazon Voucher", type: "redeemed", points: -500 },
    { user: admin._id, description: "Withdrawal to UPI", type: "withdrawal", amount: -200 },
  ]);

  await Notification.insertMany([
    { user: admin._id, title: "New reward available: Flipkart ₹450 Voucher", icon: "fa-gift", color: "#8b2fe0" },
    { user: admin._id, title: "Task completed: Watch 1 video (+15 Pts)", icon: "fa-check", color: "#22b14c" },
    { user: admin._id, title: "Sneha Kapoor joined using your referral code", icon: "fa-user", color: "#1e88e5" },
    { user: admin._id, title: "Reminder: Don't lose your 5-day streak — check in today!", icon: "fa-clock", color: "#fb8c00" },
    { user: admin._id, title: "Withdrawal of ₹200.00 processed successfully", icon: "fa-credit-card", color: "#e53935" },
  ]);

  console.log("Seed complete.");
  console.log("Login with: admin@dailyrewards4u.com / password123");
  await mongoose.connection.close();
  process.exit(0);
};

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
