import User from "../models/User.js";
import Task from "../models/Task.js";
import TaskCompletion from "../models/TaskCompletion.js";
import Transaction from "../models/Transaction.js";
import { dayKey } from "../utils/date.js";

// GET /api/tasks  -> today's checklist with completion state
export const todayTasks = async (req, res) => {
  const today = dayKey();
  const tasks = await Task.find().sort({ order: 1 });
  const done = await TaskCompletion.find({ user: req.user._id, day: today });
  const doneKeys = new Set(done.map((d) => d.taskKey));

  const list = tasks.map((t) => ({
    id: t._id,
    key: t.key,
    title: t.title,
    description: t.description,
    reward: t.reward,
    completed: doneKeys.has(t.key),
  }));

  const completedCount = list.filter((t) => t.completed).length;
  const streakBonus = req.user.streak >= 7 ? 1.5 : 1 + req.user.streak * 0.04;

  res.json({
    tasks: list,
    summary: {
      completed: completedCount,
      total: list.length,
      remaining: list.length - completedCount,
      todayPoints: req.user.todayPoints,
      streak: req.user.streak,
      streakBonus: Number(streakBonus.toFixed(2)),
    },
  });
};

// POST /api/tasks/:key/complete
export const completeTask = async (req, res) => {
  const today = dayKey();
  const task = await Task.findOne({ key: req.params.key });
  if (!task) return res.status(404).json({ message: "Task not found" });

  const existing = await TaskCompletion.findOne({
    user: req.user._id,
    taskKey: task.key,
    day: today,
  });
  if (existing) return res.status(400).json({ message: "Task already completed today" });

  await TaskCompletion.create({ user: req.user._id, taskKey: task.key, day: today });

  const u = await User.findById(req.user._id);
  u.points += task.reward;
  u.todayPoints += task.reward;
  u.tasksCompleted += 1;
  await u.save();

  await Transaction.create({
    user: u._id,
    description: `Completed Task: ${task.title}`,
    type: "earned",
    points: task.reward,
  });

  res.json({ message: "Task completed", reward: task.reward, points: u.points });
};
