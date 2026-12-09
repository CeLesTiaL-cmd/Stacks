import express from "express";
import mongoose from "mongoose";
import ProfileLinks from "../models/ProfileLinks.js";
import User from "../models/User.js";
import { requireAuth, optionalAuth } from "../middleware/auth.js";

const HOSTS = { facebook: ["facebook.com", "fb.com"], github: ["github.com"], linkedin: ["linkedin.com"], codeforces: ["codeforces.com"] };
const BASE = { facebook: "https://www.facebook.com/", github: "https://github.com/", linkedin: "https://www.linkedin.com/in/", codeforces: "https://codeforces.com/profile/" };

/** Accepts a full link OR just a username; only the real site is allowed, and the link is rebuilt from scratch (no query, no script). */
export function cleanLink(kind, raw) {
  let v = String(raw || "").trim();
  if (!v) return "";
  if (v.length > 200) throw new Error(`${kind}: link is too long`);
  if (!/^[a-z][a-z0-9+.-]*:/i.test(v) && !v.includes("/") && !v.includes(".")) v = BASE[kind] + v.replace(/^@/, "");
  if (!/^https?:\/\//i.test(v)) v = `https://${v.replace(/^\/+/, "")}`;
  let u; try { u = new URL(v); } catch { throw new Error(`${kind}: that doesn't look like a valid link`); }
  const host = u.hostname.toLowerCase().replace(/^(www|m|web|mobile)\./, "");
  if (!HOSTS[kind].includes(host)) throw new Error(`${kind}: the link must be on ${HOSTS[kind][0]}`);
  const path = u.pathname.replace(/\/+$/, "");
  if (!/^\/[\w.\-/%]{1,120}$/.test(path)) throw new Error(`${kind}: please link to your profile page`);
  return `https://${u.hostname.toLowerCase().startsWith("www.") || kind === "facebook" || kind === "linkedin" ? "www." : ""}${host}${path}`.replace("https://www.codeforces", "https://codeforces").replace("https://www.github", "https://github");
}
export function cleanLinks(body = {}) { const out = {}; for (const k of Object.keys(HOSTS)) out[k] = cleanLink(k, body[k]); return out; }

export function createProfileExtrasRouter(deps = {}) {
  const D = { ProfileLinks, User, requireAuth, optionalAuth, ...deps };
  const router = express.Router();
  router.get("/users/:id/links", D.optionalAuth, async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: "Invalid id" });
    const user = await D.User.findById(req.params.id).select("privacy");
    if (!user) return res.status(404).json({ error: "User not found" });
    if (user.privacy?.profileVisibility === "private" && String(req.user?._id) !== String(req.params.id)) return res.status(403).json({ error: "This profile is private" });
    const l = (await D.ProfileLinks.findOne({ user: req.params.id }).lean()) || {};
    res.json({ facebook: l.facebook || "", github: l.github || "", linkedin: l.linkedin || "", codeforces: l.codeforces || "" });
  });
  router.put("/users/me/links", D.requireAuth, async (req, res) => {
    let links; try { links = cleanLinks(req.body); } catch (e) { return res.status(400).json({ error: e.message }); }
    await D.ProfileLinks.findOneAndUpdate({ user: req.user._id }, { $set: links }, { upsert: true, setDefaultsOnInsert: true });
    res.json(links);
  });
  return router;
}
export default createProfileExtrasRouter();
