import mongoose from "mongoose";
const { Schema } = mongoose;

// Names/titles are copied in (snapshots), so the list needs no extra lookups — and staff stay masked as "Stacks Admin".
const S = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, enum: ["comment", "reply", "upvote", "approved", "rejected", "follow", "new_work", "appreciation", "message"], required: true },
    actorName: { type: String, default: "" },
    actorId: { type: Schema.Types.ObjectId },
    actorAvatar: { type: String, default: "" },
    content: { type: Schema.Types.ObjectId, ref: "Content" },
    contentTitle: { type: String, default: "" },
    contentSlug: { type: String, default: "" },
    comment: { type: Schema.Types.ObjectId },
    extra: { type: String, default: "" },
    readAt: { type: Date, default: null },
  },
  { timestamps: true }
);
S.index({ user: 1, createdAt: -1 });
S.index({ user: 1, readAt: 1 });
S.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 90 }); // old notifications clean themselves up after 90 days
export default mongoose.model("Notification", S);
