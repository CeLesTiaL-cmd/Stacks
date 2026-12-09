import express from "express";
import Content from "../models/Content.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import * as gemini from "../services/gemini.js";
import { semantic } from "../services/semantic.js";

const LIST = "-description -authorizedEmails -institutionDomain";
const FILTER_KEYS = ["type", "category", "country", "university", "department", "language"];

export function createSearchRouter(deps = {}) {
  const D = { Content, gemini, semantic, requireAuth, requireRole, ...deps };
  const router = express.Router();

  // Search by meaning ("how do plants fight disease?" finds a paper titled "Crop pathology") — falls back to keywords if the AI is off or busy.
  router.get("/semantic", async (req, res) => {
    const q = String(req.query.q || "").trim().replace(/\s+/g, " ");
    if (q.length < 2 || q.length > 200) return res.status(400).json({ error: "Type between 2 and 200 characters." });
    const limit = Math.min(24, Math.max(1, Number(req.query.limit) || 12));
    const page = Math.max(1, Number(req.query.page) || 1);
    const filters = {};
    for (const k of FILTER_KEYS) if (req.query[k]) filters[k] = String(req.query[k]).slice(0, 120);
    if (req.query.year) filters.year = Number(req.query.year) || undefined;
    let result = null;
    if (D.gemini.aiEnabled()) { try { result = await D.semantic.search(q, { filters }); } catch (e) { console.warn("[search] semantic unavailable:", e.message); } }
    if (!result || !result.items.length) {
      const items = await D.Content.find({ status: "approved", visibility: "public", ...filters, $text: { $search: q } }, { score: { $meta: "textScore" } })
        .sort({ score: { $meta: "textScore" } }).limit(60).select(LIST).populate("uploader", "name avatarUrl university").lean();
      result = { items, mode: "keyword" };
    }
    const total = result.items.length;
    res.json({ items: result.items.slice((page - 1) * limit, page * limit), total, page, pages: Math.ceil(total / limit), mode: result.mode });
  });

  router.post("/reindex", D.requireAuth, D.requireRole("admin", "moderator"), async (req, res) => {
    if (!D.gemini.aiEnabled()) return res.status(503).json({ error: "The AI assistant isn't enabled on this server." });
    try { res.json({ indexed: await D.semantic.ensureVectors(200) }); } catch (e) { const x = D.gemini.toHttpError(e); res.status(x.status).json({ error: x.message }); }
  });
  return router;
}
export default createSearchRouter();
