import { Router } from "express";
import rateLimit from "express-rate-limit";
import { getCaptcha, register, login, logout, me } from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";

const router = Router();

// stricter limiter on auth endpoints to slow brute-force attempts
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many attempts, please try again later." },
});

router.get("/captcha", getCaptcha);
router.post("/register", authLimiter, register);
router.post("/login", authLimiter, login);
router.post("/logout", logout);
router.get("/me", protect, me);

export default router;
