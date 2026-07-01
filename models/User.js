import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const paymentMethodSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ["UPI", "Bank", "Paytm"], required: true },
    label: { type: String, required: true },
    isDefault: { type: Boolean, default: false },
  },
  { _id: true }
);

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6, select: false },
    phone: { type: String, default: "" },
    dob: { type: String, default: "" },
    avatar: { type: String, default: "" },

    // rewards economy
    points: { type: Number, default: 0 },
    todayPoints: { type: Number, default: 0 },
    tasksCompleted: { type: Number, default: 0 },

    // wallet (in INR)
    walletBalance: { type: Number, default: 0 },
    totalEarnings: { type: Number, default: 0 },
    withdrawnAmount: { type: Number, default: 0 },
    pendingAmount: { type: Number, default: 0 },
    paymentMethods: [paymentMethodSchema],

    // streak / check-in
    streak: { type: Number, default: 0 },
    lastCheckIn: { type: Date, default: null },

    // referrals
    referralCode: { type: String, unique: true, sparse: true },
    referredBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },

    // social follow state
    socialFollowed: { type: [String], default: [] },

    // settings
    settings: {
      emailNotifications: { type: Boolean, default: true },
      pushNotifications: { type: Boolean, default: true },
      smsAlerts: { type: Boolean, default: false },
      weeklySummary: { type: Boolean, default: true },
      language: { type: String, default: "English" },
      currency: { type: String, default: "INR" },
      twoFactorEnabled: { type: Boolean, default: false },
    },

    role: { type: String, enum: ["user", "admin"], default: "user" },
  },
  { timestamps: true }
);

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.matchPassword = function (entered) {
  return bcrypt.compare(entered, this.password);
};

export default mongoose.model("User", userSchema);
