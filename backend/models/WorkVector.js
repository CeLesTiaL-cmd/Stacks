import mongoose from "mongoose";
const { Schema } = mongoose;
// One meaning-vector per public work (made from its title, tags and abstract) — powers semantic search.
export default mongoose.model("WorkVector", new Schema({ content: { type: Schema.Types.ObjectId, ref: "Content", required: true, unique: true }, textHash: String, embedding: [Number] }, { timestamps: true }));
