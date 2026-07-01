import { Router } from "express";
import { protect } from "../middleware/auth.js";
import { todayTasks, completeTask } from "../controllers/taskController.js";

const router = Router();
router.use(protect);
router.get("/", todayTasks);
router.post("/:key/complete", completeTask);
export default router;
