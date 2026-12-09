import express from "express";
import mongoose from "mongoose";
import Message from "../models/Message.js";
import UserFollow from "../models/UserFollow.js";
import User from "../models/User.js";
import { requireAuth } from "../middleware/auth.js";
import { notifier } from "../services/notifier.js";

export const convKey = (a, b) => [String(a), String(b)].sort().join(":");
export const cleanMsg = (s) => String(s || "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").replace(/\n{4,}/g, "\n\n\n").trim().slice(0, 1000);

/** Educational chat: only people who follow EACH OTHER can message. */
export function createMessagesRouter(deps = {}) {
  const D = { Message, UserFollow, User, requireAuth, notify: notifier.push, now: () => Date.now(), ...deps };
  const router = express.Router();
  const sent = new Map();
  const tooFast = (id) => { const t = D.now(); const h = (sent.get(id) || []).filter((x) => t - x < 60000); h.push(t); sent.set(id, h); return h.length > 30; };
  const mutual = async (a, b) => { const [x, y] = await Promise.all([D.UserFollow.findOne({ follower: a, following: b }), D.UserFollow.findOne({ follower: b, following: a })]); return Boolean(x && y); };
  const bad = (id) => !mongoose.isValidObjectId(id);

  router.get("/messages", D.requireAuth, async (req, res) => {
    const me = req.user._id;
    const rows = D.conversations ? await D.conversations(me) : await realConversations(D.Message, me);
    const ids = rows.map((r) => (String(r.last.from) === String(me) ? r.last.to : r.last.from));
    const users = new Map((await D.User.find({ _id: { $in: ids } }).select("name avatarUrl university").lean()).map((u) => [String(u._id), u]));
    res.json(rows.map((r, i) => ({ user: users.get(String(ids[i])) || { _id: ids[i], name: "Deleted user" }, last: { text: r.last.text, at: r.last.createdAt, mine: String(r.last.from) === String(me) }, unread: r.unread })));
  });
  router.get("/messages/unread-count", D.requireAuth, async (req, res) => res.json({ unread: await D.Message.countDocuments({ to: req.user._id, readAt: null }) }));

  router.get("/messages/with/:userId", D.requireAuth, async (req, res) => {
    const other = req.params.userId, me = req.user._id;
    if (bad(other) || String(other) === String(me)) return res.status(400).json({ error: "Invalid user" });
    const user = await D.User.findById(other).select("name avatarUrl university isSuspended");
    if (!user) return res.status(404).json({ error: "User not found" });
    const q = { convKey: convKey(me, other) };
    if (req.query.after) { const d = new Date(String(req.query.after)); if (!Number.isNaN(d.getTime())) q.createdAt = { $gt: d }; }
    const messages = (await D.Message.find(q).sort({ createdAt: -1 }).limit(60).lean()).reverse();
    await D.Message.updateMany({ convKey: q.convKey, to: me, readAt: null }, { $set: { readAt: new Date(D.now()) } });
    res.json({ messages, canSend: !user.isSuspended && (await mutual(me, other)), user });
  });

  router.post("/messages/with/:userId", D.requireAuth, async (req, res) => {
    const other = req.params.userId, me = req.user._id;
    if (bad(other) || String(other) === String(me)) return res.status(400).json({ error: "Invalid user" });
    const text = cleanMsg(req.body.text);
    if (!text) return res.status(400).json({ error: "Write a message first." });
    const user = await D.User.findById(other).select("isSuspended");
    if (!user || user.isSuspended) return res.status(404).json({ error: "User not found" });
    if (!(await mutual(me, other))) return res.status(403).json({ error: "You can chat only with people who follow you and whom you follow back." });
    if (tooFast(String(me))) return res.status(429).json({ error: "You're sending messages too fast. Please wait a moment." });
    const m = await D.Message.create({ from: me, to: other, convKey: convKey(me, other), text });
    D.notify({ to: other, type: "message", actor: req.user }).catch(() => {});
    res.status(201).json(m);
  });

  router.delete("/messages/:id", D.requireAuth, async (req, res) => {
    if (bad(req.params.id)) return res.status(400).json({ error: "Invalid id" });
    const m = await D.Message.findOne({ _id: req.params.id, from: req.user._id });
    if (!m) return res.status(404).json({ error: "Not found" });
    await m.deleteOne();
    res.json({ ok: true });
  });
  return router;
}
async function realConversations(Msg, me) {
  const id = new mongoose.Types.ObjectId(String(me));
  return Msg.aggregate([
    { $match: { $or: [{ from: id }, { to: id }] } }, { $sort: { createdAt: -1 } },
    { $group: { _id: "$convKey", last: { $first: "$$ROOT" }, unread: { $sum: { $cond: [{ $and: [{ $eq: ["$to", id] }, { $eq: ["$readAt", null] }] }, 1, 0] } } } },
    { $sort: { "last.createdAt": -1 } }, { $limit: 30 },
  ]);
}
export default createMessagesRouter();
