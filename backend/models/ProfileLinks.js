import mongoose from "mongoose";
const { Schema } = mongoose;
// Social/profile links, kept in their own collection so the User model stays untouched.
export default mongoose.model("ProfileLinks", new Schema({
  user: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
  facebook: { type: String, default: "" }, github: { type: String, default: "" }, linkedin: { type: String, default: "" }, codeforces: { type: String, default: "" },
}, { timestamps: true }));
