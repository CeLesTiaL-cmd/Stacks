import mongoose from "mongoose";
const { Schema } = mongoose;
// "Words of Appreciation" about Stacks, shown on the home page after a moderator approves them. One note per person.
export default mongoose.model("Appreciation", new Schema({
  user: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
  name: { type: String, required: true }, roleLabel: { type: String, default: "" }, avatarUrl: { type: String, default: "" },
  message: { type: String, required: true, maxlength: 280 }, rating: { type: Number, min: 1, max: 5, default: 5 },
  status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending", index: true },
}, { timestamps: true }));
