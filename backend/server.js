import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import mongoose from "mongoose";

import { connectDB } from "./config/db.js";
import { initFirebaseAdmin } from "./config/firebaseAdmin.js";
import { cacheFor, errorHandler, gzipJson, installAsyncErrorForwarding, sanitizeInput, serverTiming } from "./middleware/hardening.js";
import { microCache, invalidateOnWrite } from "./middleware/microCache.js";
import { ensureIndexes } from "./config/indexes.js";

import usersRoutes from "./routes/users.js";
import contentRoutes from "./routes/content.js";
import commentsRoutes from "./routes/comments.js";
import adminRoutes from "./routes/admin.js";
import adminExtraRoutes from "./routes/adminExtra.js";
import statsRoutes from "./routes/stats.js";
import commentsPlusRoutes from "./routes/commentsPlus.js";
import aiRoutes from "./routes/ai.js";
import socialRoutes from "./routes/social.js";
import searchRoutes from "./routes/search.js";
import appreciationRoutes from "./routes/appreciations.js";
import profileExtrasRoutes from "./routes/profileExtras.js";
import messagesRoutes from "./routes/messages.js";
import { semantic } from "./services/semantic.js";
import { aiEnabled } from "./services/gemini.js";
import { afterJson } from "./middleware/afterJson.js";
import { notifier } from "./services/notifier.js";
import { verifiedGate } from "./middleware/verifiedGate.js";

await installAsyncErrorForwarding();

const app = express();
app.set("trust proxy", 1); // behind Render's proxy: without this every visitor shares ONE rate-limit bucket

const allowed = (process.env.CLIENT_ORIGIN || "http://localhost:5173").split(",").map((s) => s.trim()).filter(Boolean);
const MAX_MB = Number(process.env.MAX_FILE_SIZE_MB || 50);

app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors({ origin: (origin, cb) => cb(null, !origin || allowed.includes(origin)), credentials: true }));
app.use(serverTiming);
app.use(gzipJson);
app.use(express.json({ limit: "2mb" }));
app.use(sanitizeInput);

const limiter = (windowMs, max) => rateLimit({ windowMs, max, standardHeaders: true, legacyHeaders: false, message: { error: "Too many requests. Please wait a moment." } });
app.use("/api", limiter(15 * 60 * 1000, 600));
app.post("/api/content", limiter(30 * 60 * 1000, 20));
app.post("/api/comments/content/:contentId", limiter(10 * 60 * 1000, 30));
app.use("/api/ai", limiter(60 * 1000, 20));
app.use("/api/search", limiter(60 * 1000, 20));
app.post("/api/appreciations", limiter(60 * 60 * 1000, 10));
app.post("/api/messages/with/:userId", limiter(60 * 1000, 40));
app.post(["/api/content", "/api/comments/content/:contentId", "/api/ai/chat", "/api/ai/summary"], ...verifiedGate);

// Public, identical-for-everyone responses can be cached briefly.
app.get(["/api/content/filters", "/api/content/leaderboard", "/api/users/leaderboard"], cacheFor(60));

// Fast path for the pages everyone opens first (cached 30 s, emptied automatically after any write).
app.use(invalidateOnWrite);
app.get(["/api/content", "/api/content/filters", "/api/content/leaderboard", "/api/users/leaderboard", "/api/stats", "/api/stats/featured", "/api/search/semantic", "/api/appreciations"], microCache(30000));

app.get("/api/health", (req, res) => res.json({ ok: true, db: mongoose.connection.readyState === 1, time: new Date().toISOString() }));

// Notifications are sent by watching these routes (their own code is not changed).
app.post("/api/comments/content/:contentId", afterJson((req, body) => notifier.onComment(req, body)));
app.patch("/api/admin/content/:id/approve", afterJson((req) => notifier.onModeration(req, "approve")));
app.patch("/api/admin/content/:id/approve", afterJson((req) => semantic.indexWork(req.params.id))); // new public work becomes searchable by meaning
app.patch("/api/admin/content/:id/reject", afterJson((req) => notifier.onModeration(req, "reject")));

app.use("/api", socialRoutes);
app.use("/api", appreciationRoutes);
app.use("/api", profileExtrasRoutes);
app.use("/api", messagesRoutes);
app.use("/api/search", searchRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/content", contentRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/comments", commentsPlusRoutes); // upvotes + masked staff identity, before the original router
app.use("/api/comments", commentsRoutes);
app.use("/api/admin", adminExtraRoutes); // stricter routes first
app.use("/api/admin", adminRoutes);

app.use("/api", (req, res) => res.status(404).json({ error: "Not found" }));
app.use(errorHandler(MAX_MB));

process.on("unhandledRejection", (reason) => console.error("Unhandled rejection:", reason));

const PORT = process.env.PORT || 5000;
async function start() {
  initFirebaseAdmin();
  await connectDB();
  ensureIndexes(); // don't block start-up
  if (aiEnabled()) setTimeout(() => semantic.ensureVectors(60).catch((e) => console.warn("[search] backfill skipped:", e.message)), 20000); // index existing works once
  app.listen(PORT, () => console.log(`API listening on http://localhost:${PORT}`));
}
start().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
