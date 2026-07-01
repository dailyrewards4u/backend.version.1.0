import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";

import { connectDB } from "./config/db.js";
import { notFound, errorHandler } from "./middleware/error.js";

import authRoutes from "./routes/authRoutes.js";
import pointsRoutes from "./routes/pointsRoutes.js";
import rewardRoutes from "./routes/rewardRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import coreRoutes from "./routes/coreRoutes.js";

const app = express();

await connectDB();

// security + parsing
app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
if (process.env.NODE_ENV !== "production") app.use(morgan("dev"));

// global rate limiter
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

app.get("/api/health", (req, res) => res.json({ status: "ok", time: new Date() }));

// mount routers
app.use("/api/auth", authRoutes);
app.use("/api/points", pointsRoutes);
app.use("/api/rewards", rewardRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api", coreRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
