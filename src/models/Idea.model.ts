import mongoose, { Schema } from "mongoose";
import { IIdea } from "../types";

const ideaSchema = new Schema<IIdea>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: { type: Schema.Types.ObjectId, ref: "Category", required: true },
    author: { type: Schema.Types.ObjectId, ref: "User", required: true },
    tags: [{ type: String, trim: true }],
    votes: [{ type: Schema.Types.ObjectId, ref: "User" }],
    voteCount: { type: Number, default: 0 },
    commentCount: { type: Number, default: 0 },
    status: { type: String, enum: ["active", "archived"], default: "active" },
    trendingScore: { type: Number, default: 0 },
  },
  { timestamps: true },
);

ideaSchema.index({ voteCount: -1, createdAt: -1, trendingScore: -1 });

export default mongoose.model<IIdea>("Idea", ideaSchema);
