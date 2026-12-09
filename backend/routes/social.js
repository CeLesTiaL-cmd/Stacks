import express from "express";
import mongoose from "mongoose";
import UserFollow from "../models/UserFollow.js";
import Notification from "../models/Notification.js";
import User from "../models/User.js";
import Content from "../models/Content.js";
import { requireAuth, optionalAuth } from "../middleware/auth.js";
import { notifier } from "../services/notifier.js";

export function createSocialRouter(deps = {}) {
  const D = { UserFollow, Notification, User, Content, requireAuth, optionalAuth, notify: notifier.push, ...deps };
  const router = express.Router();
  const okId = (id) => mongoose.isValidObjectId(id);

  router.get("/users/:id/follow-status", D.optionalAuth, async (req, res) => {
    if (!okId(req.params.id)) return res.status(400).json({ error: "Invalid id" });
    const [followers, following, mine, theirs] = await Promise.all([
      D.UserFollow.countDocuments({ following: req.params.id }), D.UserFollow.countDocuments({ follower: req.params.id }),
      req.user ? D.UserFollow.findOne({ follower: req.user._id, following: req.params.id }) : null,
      req.user ? D.UserFollow.findOne({ follower: req.params.id, following: req.user._id }) : null,
    ]);
    res.json({ followers, following, isFollowing: Boolean(mine), mutual: Boolean(mine && theirs) });
  });

  router.post("/users/:id/follow", D.requireAuth, async (req, res) => {
    const id = req.params.id;
    if (!okId(id)) return res.status(400).json({ error: "Invalid id" });
    if (String(id) === String(req.user._id)) return res.status(400).json({ error: "You can't follow yourself." });
    const target = await D.User.findById(id).select("isSuspended");
    if (!target || target.isSuspended) return res.status(404).json({ error: "User not found" });
    const existing = await D.UserFollow.findOne({ follower: req.user._id, following: id });
    if (existing) await existing.deleteOne();
    else {
      try { await D.UserFollow.create({ follower: req.user._id, following: id }); } catch (e) { if (e.code !== 11000) throw e; }
      D.notify({ to: id, type: "follow", actor: req.user }).catch(() => {});
    }
    const [followers, following] = await Promise.all([D.UserFollow.countDocuments({ following: id }), D.UserFollow.countDocuments({ follower: req.user._id })]);
    // keep the counters shown on profiles exact (set from real counts, so they can never drift)
    await D.User.updateOne({ _id: id }, { $set: { "stats.followersCount": followers } });
    await D.User.updateOne({ _id: req.user._id }, { $set: { "stats.followingCount": following } });
    res.json({ isFollowing: !existing, followers });
  });

  router.get("/feed", D.requireAuth, async (req, res) => {
    const rows = await D.UserFollow.find({ follower: req.user._id }).select("following").lean();
    const ids = rows.map((r) => r.following);
    if (!ids.length) return res.json({ items: [], following: 0 });
    const items = await D.Content.find({ uploader: { $in: ids }, status: "approved", visibility: "public" })
      .sort({ createdAt: -1 }).limit(Math.min(24, Number(req.query.limit) || 8))
      .select("-description -authorizedEmails -institutionDomain").populate("uploader", "name avatarUrl university").lean();
    res.json({ items, following: ids.length });
  });

  router.get("/notifications", D.requireAuth, async (req, res) => {
    const [items, unread] = await Promise.all([D.Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(30).lean(), D.Notification.countDocuments({ user: req.user._id, readAt: null })]);
    res.json({ items, unread });
  });
  router.get("/notifications/unread-count", D.requireAuth, async (req, res) => res.json({ unread: await D.Notification.countDocuments({ user: req.user._id, readAt: null }) }));
  router.post("/notifications/read", D.requireAuth, async (req, res) => {
    await D.Notification.updateMany({ user: req.user._id, readAt: null }, { $set: { readAt: new Date() } });
    res.json({ ok: true });
  });
  return router;
}
export default createSocialRouter();
