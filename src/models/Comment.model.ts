import mongoose, { Schema } from "mongoose";
import { IComment } from "../types";

const commentSchema = new Schema<IComment>(
  {
    content: { type: String, required: true, trim: true },
    author: { type: Schema.Types.ObjectId, ref: "User", required: true },
    idea: { type: Schema.Types.ObjectId, ref: "Idea", required: true },
    parentComment: {
      type: Schema.Types.ObjectId,
      ref: "Comment",
      default: null,
    },
  },
  { timestamps: true },
);

export default mongoose.model<IComment>("Comment", commentSchema);
