import mongoose from "mongoose";

const rewardSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    subtitle: { type: String, default: "" },
    cost: { type: Number, required: true }, // points required
    iconText: { type: String, default: "" }, // e.g. "a", "F", "₹"
    iconBg: { type: String, default: "#000" },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model("Reward", rewardSchema);
