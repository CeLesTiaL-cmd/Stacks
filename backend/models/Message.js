import mongoose from "mongoose";
const { Schema } = mongoose;
// A direct message between two people who follow each other. convKey = the two user ids, sorted.
const S = new Schema({
  from: { type: Schema.Types.ObjectId, ref: "User", required: true }, to: { type: Schema.Types.ObjectId, ref: "User", required: true },
  convKey: { type: String, required: true }, text: { type: String, required: true, maxlength: 1000 }, readAt: { type: Date, default: null },
}, { timestamps: true });
S.index({ convKey: 1, createdAt: -1 });
S.index({ to: 1, readAt: 1 });
export default mongoose.model("Message", S);
