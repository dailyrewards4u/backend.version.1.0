import mongoose from "mongoose";

const redemptionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    reward: { type: mongoose.Schema.Types.ObjectId, ref: "Reward", required: true },
    rewardName: { type: String, required: true },
    pointsUsed: { type: Number, required: true },
    status: { type: String, enum: ["processing", "delivered", "cancelled"], default: "processing" },
  },
  { timestamps: true }
);

export default mongoose.model("Redemption", redemptionSchema);
