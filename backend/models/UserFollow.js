import mongoose from "mongoose";
const { Schema } = mongoose;

// "follower follows following" — one row per pair.
const S = new Schema(
  { follower: { type: Schema.Types.ObjectId, ref: "User", required: true }, following: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true } },
  { timestamps: true }
);
S.index({ follower: 1, following: 1 }, { unique: true });
export default mongoose.model("UserFollow", S);
