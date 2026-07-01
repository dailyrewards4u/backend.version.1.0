import mongoose from "mongoose";

// Tracks which task a user completed on which day
const taskCompletionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    taskKey: { type: String, required: true },
    day: { type: String, required: true }, // YYYY-MM-DD
  },
  { timestamps: true }
);
taskCompletionSchema.index({ user: 1, taskKey: 1, day: 1 }, { unique: true });

export default mongoose.model("TaskCompletion", taskCompletionSchema);
