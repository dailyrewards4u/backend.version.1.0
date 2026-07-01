import mongoose from "mongoose";

const offerSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    type: { type: String, required: true }, // App Install / Survey / Video / Trial
    reward: { type: Number, required: true },
    status: { type: String, enum: ["active", "limited", "expired"], default: "active" },
  },
  { timestamps: true }
);

export default mongoose.model("Offer", offerSchema);
