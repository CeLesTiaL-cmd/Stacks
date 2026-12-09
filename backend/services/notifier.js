import RealNotification from "../models/Notification.js";
import RealUserFollow from "../models/UserFollow.js";
import RealUser from "../models/User.js";
import RealContent from "../models/Content.js";
import RealComment from "../models/Comment.js";

const STAFF = ["admin", "moderator"];

export function createNotifier(deps = {}) {
  const D = { Notification: RealNotification, UserFollow: RealUserFollow, User: RealUser, Content: RealContent, Comment: RealComment, ...deps };

  /** Create one notification. Never notifies yourself; staff show as "Stacks Admin"/"Stacks Moderator"; upvotes de-duplicated. */
  async function push({ to, type, actor, content, commentId, text }) {
    if (!to || (actor && String(actor._id) === String(to))) return;
    const staff = actor && STAFF.includes(actor.role);
    const doc = {
      user: to, type, extra: text || "", comment: commentId,
      actorName: staff ? (actor.role === "admin" ? "Stacks Admin" : "Stacks Moderator") : actor?.name || "",
      actorId: staff ? undefined : actor?._id, actorAvatar: staff ? "" : actor?.avatarUrl || "",
      content: content?._id, contentTitle: content?.title || "", contentSlug: content?.slug || "",
    };
    if (type === "upvote" && (await D.Notification.findOne({ user: to, type, comment: commentId, actorId: doc.actorId }))) return;
    if (type === "message" && (await D.Notification.findOne({ user: to, type, actorId: doc.actorId, readAt: null }))) return; // one per unread chat
    await D.Notification.create(doc);
  }

  /** A comment or reply was posted. */
  async function onComment(req, body) {
    const id = body?._id || body?.comment?._id;
    if (!id) return;
    const c = await D.Comment.findById(id).select("content author parentComment");
    if (!c) return;
    const work = await D.Content.findById(c.content).select("title slug uploader");
    if (!work) return;
    let replied = null;
    if (c.parentComment) {
      const parent = await D.Comment.findById(c.parentComment).select("author");
      replied = parent?.author;
      await push({ to: replied, type: "reply", actor: req.user, content: work, commentId: c._id });
    }
    if (!replied || String(replied) !== String(work.uploader)) await push({ to: work.uploader, type: "comment", actor: req.user, content: work, commentId: c._id });
  }

  /** A moderator approved/rejected a work: tell the author; when approved, tell the author's followers. */
  async function onModeration(req, kind) {
    const work = await D.Content.findById(req.params.id).select("title slug uploader visibility");
    if (!work) return;
    await push({ to: work.uploader, type: kind === "approve" ? "approved" : "rejected", actor: req.user, content: work, text: kind === "reject" ? String(req.body?.reason || "").slice(0, 200) : "" });
    if (kind !== "approve" || work.visibility !== "public") return;
    if (await D.Notification.findOne({ type: "new_work", content: work._id })) return; // already announced
    const author = await D.User.findById(work.uploader).select("name avatarUrl");
    const followers = await D.UserFollow.find({ following: work.uploader }).select("follower").limit(500).lean();
    for (const f of followers) await push({ to: f.follower, type: "new_work", actor: { _id: work.uploader, name: author?.name, avatarUrl: author?.avatarUrl }, content: work });
  }

  return { push, onComment, onModeration };
}
export const notifier = createNotifier();
