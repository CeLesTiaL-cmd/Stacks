import crypto from "crypto";

// A tiny in-memory cache for read-only list endpoints. Visitors on Home/Discover all ask for the same data,
// so after the first request the answer comes back without touching the database (which is far away).
const store = new Map();
const MAX = 500;
const keyOf = (req) => `${req.originalUrl}|${crypto.createHash("sha1").update(req.headers.authorization || "").digest("hex").slice(0, 12)}`;

export function microCache(ttlMs = 30000) {
  return (req, res, next) => {
    if (req.method !== "GET") return next();
    const key = keyOf(req);
    const hit = store.get(key);
    if (hit && Date.now() - hit.at < ttlMs) {
      res.set("X-Cache", "HIT");
      return res.json(hit.body);
    }
    const original = res.json.bind(res);
    res.json = (body) => {
      if (res.statusCode === 200) {
        if (store.size >= MAX) store.delete(store.keys().next().value);
        store.set(key, { at: Date.now(), body });
      }
      res.set("X-Cache", "MISS");
      return original(body);
    };
    return next();
  };
}

export const clearMicroCache = () => store.clear();

/** Any successful write (upload, approve, star, comment…) empties the cache so nobody sees stale lists. */
export function invalidateOnWrite(req, res, next) {
  if (req.method !== "GET" && req.method !== "OPTIONS" && req.method !== "HEAD") {
    res.on("finish", () => { if (res.statusCode < 400) store.clear(); });
  }
  next();
}
