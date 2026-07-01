import mongoose from "mongoose";

// Static task catalogue (today's checklist)
const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: "" },
    reward: { type: Number, required: true }, // points
    key: { type: String, required: true, unique: true }, // stable id e.g. "daily-checkin"
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model("Task", taskSchema);
