import { prefetch } from "../api/client.js";

const seen = new Set();
/** Called when the pointer touches a work's card: load the page code and its comments before the click. */
export function prefetchWork(slug) {
  if (!slug || seen.has(slug)) return;
  seen.add(slug);
  setTimeout(() => seen.delete(slug), 60000);
  import("../pages/ContentDetail.jsx").catch(() => {});
  prefetch(`/api/comments/by-slug/${encodeURIComponent(slug)}`, undefined, 60000);
}
