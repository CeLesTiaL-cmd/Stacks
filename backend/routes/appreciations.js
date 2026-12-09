import express from "express";
import mongoose from "mongoose";
import Appreciation from "../models/Appreciation.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { notifier } from "../services/notifier.js";

const ROLE = { student: "Student", teacher: "Teacher", researcher: "Researcher", organization: "Organization", university_admin: "University admin", moderator: "Stacks team", admin: "Stacks team" };
export const cleanText = (s) => String(s || "").replace(/<[^>]*>/g, "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim().slice(0, 280);
export const labelFor = (u) => [ROLE[u.role] || "Member", ["admin", "moderator"].includes(u.role) ? "" : u.university].filter(Boolean).join(" · ");

export function createAppreciationRouter(deps = {}) {
  const D = { Appreciation, requireAuth, requireRole, notify: notifier.push, ...deps };
  const staff = [D.requireAuth, D.requireRole("admin", "moderator")];
  const router = express.Router();

  router.get("/appreciations", async (req, res) => res.json(await D.Appreciation.find({ status: "approved" }).sort({ createdAt: -1 }).limit(12).select("name roleLabel avatarUrl message rating createdAt").lean()));
  router.get("/appreciations/mine", D.requireAuth, async (req, res) => res.json((await D.Appreciation.findOne({ user: req.user._id }).select("message rating status").lean()) || null));

  router.post("/appreciations", D.requireAuth, async (req, res) => {
    const message = cleanText(req.body.message);
    const rating = Math.min(5, Math.max(1, Math.round(Number(req.body.rating) || 5)));
    if (message.length < 10) return res.status(400).json({ error: "Please write at least 10 characters." });
    const staffUser = ["admin", "moderator"].includes(req.user.role);
    await D.Appreciation.findOneAndUpdate(
      { user: req.user._id },
      { $set: { name: staffUser ? (req.user.role === "admin" ? "Stacks Admin" : "Stacks Moderator") : req.user.name, roleLabel: labelFor(req.user), avatarUrl: staffUser ? "" : req.user.avatarUrl || "", message, rating, status: "pending" } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    res.status(201).json({ ok: true, status: "pending" });
  });
  router.delete("/appreciations/mine", D.requireAuth, async (req, res) => { await D.Appreciation.deleteOne({ user: req.user._id }); res.json({ ok: true }); });

  router.get("/admin/appreciations", ...staff, async (req, res) => {
    const filter = ["pending", "approved", "rejected"].includes(req.query.status) ? { status: req.query.status } : {};
    res.json(await D.Appreciation.find(filter).sort({ createdAt: -1 }).limit(100).lean());
  });
  router.patch("/admin/appreciations/:id", ...staff, async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id) || !["approved", "rejected", "pending"].includes(req.body.status)) return res.status(400).json({ error: "Invalid request" });
    const a = await D.Appreciation.findByIdAndUpdate(req.params.id, { $set: { status: req.body.status } }, { new: true });
    if (!a) return res.status(404).json({ error: "Not found" });
    if (req.body.status === "approved") D.notify({ to: a.user, type: "appreciation", actor: req.user }).catch(() => {});
    res.json(a);
  });
  router.delete("/admin/appreciations/:id", ...staff, async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: "Invalid id" });
    await D.Appreciation.deleteOne({ _id: req.params.id });
    res.json({ ok: true });
  });
  return router;
}
export default createAppreciationRouter();
