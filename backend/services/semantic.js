import crypto from "crypto";
import RealContent from "../models/Content.js";
import RealWorkVector from "../models/WorkVector.js";
import * as realGemini from "./gemini.js";
import { dot } from "./rag.js";

export const workText = (c) => [c.title, String(c.type || "").replace(/_/g, " "), c.category, c.subcategory, (c.tags || []).join(", "), c.abstract, String(c.description || "").slice(0, 800), [c.university, c.department, c.course].filter(Boolean).join(" · ")].filter(Boolean).join("\n").slice(0, 2000);
const hash = (s) => crypto.createHash("sha1").update(s).digest("hex");
const PUBLIC = { status: "approved", visibility: "public" };
const FIELDS = "title type category subcategory tags abstract description university department course";
const LIST = "-description -authorizedEmails -institutionDomain";

export function createSemantic(deps = {}) {
  const D = { Content: RealContent, WorkVector: RealWorkVector, gemini: realGemini, now: () => Date.now(), ...deps };
  let cache = { at: 0, rows: [] };
  const qCache = new Map();
  let day = { d: "", n: 0 };
  const budget = () => { const d = new Date(D.now()).toISOString().slice(0, 10); if (day.d !== d) day = { d, n: 0 }; return day.n < Number(process.env.SEMANTIC_DAILY_LIMIT || 2000); };

  /** Embed every public work that has no vector yet (or whose text changed). Safe to call often. */
  async function ensureVectors(limit = 40) {
    const works = await D.Content.find(PUBLIC).select(FIELDS).limit(500).lean();
    const have = new Map((await D.WorkVector.find({ content: { $in: works.map((w) => w._id) } }).select("content textHash").lean()).map((v) => [String(v.content), v.textHash]));
    const todo = works.map((w) => ({ w, text: workText(w) })).filter((x) => have.get(String(x.w._id)) !== hash(x.text)).slice(0, limit);
    if (!todo.length) return 0;
    const vecs = await D.gemini.embedTexts(todo.map((x) => x.text), "RETRIEVAL_DOCUMENT");
    await Promise.all(todo.map((x, i) => D.WorkVector.updateOne({ content: x.w._id }, { $set: { textHash: hash(x.text), embedding: vecs[i] } }, { upsert: true })));
    cache.at = 0;
    return todo.length;
  }
  async function indexWork(id) {
    const w = await D.Content.findById(id).select(`${FIELDS} status visibility`).lean();
    if (!w || w.status !== "approved" || w.visibility !== "public") return;
    const text = workText(w);
    const [v] = await D.gemini.embedTexts([text], "RETRIEVAL_DOCUMENT");
    await D.WorkVector.updateOne({ content: w._id }, { $set: { textHash: hash(text), embedding: v } }, { upsert: true });
    cache.at = 0;
  }
  async function embedQuery(q) {
    const key = q.toLowerCase();
    const hit = qCache.get(key);
    if (hit) return hit;
    if (!budget()) throw new Error("daily semantic-search budget used");
    day.n += 1;
    const [v] = await D.gemini.embedTexts([q], "RETRIEVAL_QUERY");
    if (qCache.size > 200) qCache.delete(qCache.keys().next().value);
    qCache.set(key, v);
    return v;
  }
  async function vectors() {
    if (D.now() - cache.at < 60000 && cache.rows.length) return cache.rows;
    cache = { at: D.now(), rows: await D.WorkVector.find({}).select("content embedding").lean() };
    return cache.rows;
  }

  /** Ranked by meaning. Works are re-checked against the PUBLIC filter at query time, so a work that became private disappears at once. */
  async function search(q, { filters = {} } = {}) {
    const rows = await vectors();
    if (!rows.length) return { items: [], mode: "semantic", empty: true };
    const qv = await embedQuery(q);
    const words = q.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) || [];
    const scored = rows.map((r) => ({ id: String(r.content), score: dot(r.embedding, qv) })).sort((a, b) => b.score - a.score).slice(0, 80);
    const best = scored[0]?.score || 0;
    const keep = scored.filter((s) => s.score >= Math.max(0.3, best - 0.2)).slice(0, 60);
    if (!keep.length) return { items: [], mode: "semantic" };
    const docs = await D.Content.find({ _id: { $in: keep.map((k) => k.id) }, ...PUBLIC, ...filters }).select(LIST).populate("uploader", "name avatarUrl university").lean();
    const score = new Map(keep.map((k) => [k.id, k.score]));
    const boosted = (d) => score.get(String(d._id)) + (words.some((w) => String(d.title).toLowerCase().includes(w)) ? 0.08 : 0);
    return { items: docs.sort((a, b) => boosted(b) - boosted(a)), mode: "semantic" };
  }
  return { ensureVectors, indexWork, search };
}
export const semantic = createSemantic();
