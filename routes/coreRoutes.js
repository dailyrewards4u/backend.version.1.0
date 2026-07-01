import { Router } from "express";
import { protect } from "../middleware/auth.js";
import {
  referralOverview,
  walletOverview,
  withdraw,
  addPaymentMethod,
  listTransactions,
  history,
  listNotifications,
  markAllRead,
  followPlatform,
  updateProfile,
  updateSettings,
  profileStats,
  dashboard,
} from "../controllers/coreController.js";

const router = Router();
router.use(protect);

router.get("/dashboard", dashboard);

router.get("/referrals", referralOverview);

router.get("/wallet", walletOverview);
router.post("/wallet/withdraw", withdraw);
router.post("/wallet/payment-method", addPaymentMethod);

router.get("/transactions", listTransactions);
router.get("/history", history);

router.get("/notifications", listNotifications);
router.patch("/notifications/read-all", markAllRead);

router.post("/social/follow", followPlatform);

router.put("/profile", updateProfile);
router.put("/profile/settings", updateSettings);
router.get("/profile/stats", profileStats);

export default router;
