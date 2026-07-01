import { Router } from "express";
import { protect } from "../middleware/auth.js";
import { checkinStatus, checkin, listOffers, earn } from "../controllers/pointsController.js";

const router = Router();
router.use(protect);
router.get("/checkin-status", checkinStatus);
router.post("/checkin", checkin);
router.get("/offers", listOffers);
router.post("/earn", earn);
export default router;
