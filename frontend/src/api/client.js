import axios from "axios";
import { auth } from "../firebase.js";

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000", timeout: 60000 });
api.interceptors.request.use(async (config) => {
  const user = auth.currentUser;
  if (user) config.headers.Authorization = `Bearer ${await user.getIdToken()}`;
  return config;
});

const cache = new Map();
const inflight = new Map();
// The cache key includes WHO is signed in, so one person's data can never be shown to another on a shared browser.
const uid = () => auth.currentUser?.uid || "anon";
const keyOf = (url, params) => `${uid()}|${url}|${JSON.stringify(params || {})}`;

export function cachedGet(url, { params, ttl = 60000 } = {}) {
  const key = keyOf(url, params);
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < ttl) return Promise.resolve(hit.data);
  if (inflight.has(key)) return inflight.get(key);
  const p = api.get(url, { params }).then((r) => { cache.set(key, { at: Date.now(), data: r.data }); return r.data; }).finally(() => inflight.delete(key));
  inflight.set(key, p);
  return p;
}

/** Whatever we already have for this request (any age), so a page can paint instantly. */
export const peek = (url, params) => cache.get(keyOf(url, params))?.data;

/** Warm the cache before the user needs it (e.g. while hovering a link). */
export const prefetch = (url, params, ttl = 60000) => cachedGet(url, { params, ttl }).catch(() => {});

/**
 * Stale-while-revalidate: call onData(cached) immediately if we have it, then fetch fresh data
 * (skipped when the cached copy is younger than ttl) and call onData(fresh).
 */
export function swrGet(url, { params, ttl = 30000, signal, onData } = {}) {
  const key = keyOf(url, params);
  const hit = cache.get(key);
  if (hit) onData?.(hit.data, { cached: true });
  if (hit && Date.now() - hit.at < ttl) return Promise.resolve(hit.data);
  let p = inflight.get(key); // reuse a request that is already on its way (e.g. started by hover-prefetch)
  if (!p) {
    p = api.get(url, { params, signal }).then((r) => { cache.set(key, { at: Date.now(), data: r.data }); return r.data; }).finally(() => inflight.delete(key));
    inflight.set(key, p);
  }
  return p.then((d) => { onData?.(d, { cached: false }); return d; });
}

export const clearApiCache = () => cache.clear();

export function errorMessage(err, t) {
  if (err?.response?.data?.error) return err.response.data.error;
  if (err?.code === "ECONNABORTED") return t("err.timeout");
  if (err?.code === "ERR_NETWORK" || err?.message === "Network Error") return t("err.network");
  if (err?.response?.status === 413) return t("err.tooLarge");
  if (err?.response?.status === 429) return t("err.rate");
  return err?.message && !String(err.message).startsWith("Request failed") ? err.message : t("err.generic");
}
export default api;
