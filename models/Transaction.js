import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    description: { type: String, required: true },
    // type drives the tag colour on the frontend
    type: { type: String, enum: ["earned", "redeemed", "withdrawal"], required: true },
    // points delta (+/-) when the movement is in points
    points: { type: Number, default: 0 },
    // cash delta (+/-) in INR when the movement is money
    amount: { type: Number, default: 0 },
    meta: { type: Object, default: {} },
  },
  { timestamps: true }
);

export default mongoose.model("Transaction", transactionSchema);
