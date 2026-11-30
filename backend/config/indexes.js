import Content from "../models/Content.js";
import Comment from "../models/Comment.js";

/** Idempotent: creates the indexes the list pages sort/filter by (safe to run on every start). */
export async function ensureIndexes() {
  try {
    await Promise.all([
      Content.collection.createIndex({ status: 1, visibility: 1, createdAt: -1 }),
      Content.collection.createIndex({ status: 1, visibility: 1, "counts.stars": -1 }),
      Content.collection.createIndex({ uploader: 1, createdAt: -1 }),
      Comment.collection.createIndex({ content: 1, createdAt: 1 }),
    ]);
  } catch (err) {
    console.warn("Index setup skipped:", err.message);
  }
}
