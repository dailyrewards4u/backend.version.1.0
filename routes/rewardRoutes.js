import { Router } from "express";
import { protect } from "../middleware/auth.js";
import {
  listRewards,
  topRewards,
  redeem,
  redemptionHistory,
} from "../controllers/rewardController.js";

const router = Router();
router.use(protect);
router.get("/", listRewards);
router.get("/top", topRewards);
router.get("/history", redemptionHistory);
router.post("/:id/redeem", redeem);
export default router;
