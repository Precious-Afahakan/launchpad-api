import { Response } from "express";
import Comment from "../models/Comment.model";
import Idea from "../models/Idea.model";
import { AuthRequest } from "../types";

export const createComment = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  try {
    const { content, parentComment } = req.body;
    const { ideaId } = req.params;

    if (!content) {
      res
        .status(400)
        .json({ success: false, message: "Comment content is required" });
      return;
    }

    const idea = await Idea.findById(ideaId);
    if (!idea) {
      res.status(404).json({ success: false, message: "Idea not found" });
      return;
    }

    // if replying to a comment, make sure parent exists
    if (parentComment) {
      const parent = await Comment.findById(parentComment);
      if (!parent) {
        res
          .status(404)
          .json({ success: false, message: "Parent comment not found" });
        return;
      }
    }

    const comment = await Comment.create({
      content,
      author: req.user?._id,
      idea: ideaId,
      parentComment: parentComment || null,
    });

    await comment.populate("author", "username avatar");

    await Idea.findByIdAndUpdate(ideaId, { $inc: { commentCount: 1 } });

    res.status(201).json({
      success: true,
      message: "Comment added successfully",
      data: { comment },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getComments = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  try {
    const { ideaId } = req.params;

    const idea = await Idea.findById(ideaId);
    if (!idea) {
      res.status(404).json({ success: false, message: "Idea not found" });
      return;
    }

    const comments = await Comment.find({ idea: ideaId, parentComment: null })
      .populate("author", "username avatar")
      .sort({ createdAt: -1 });

    const commentsWithReplies = await Promise.all(
      comments.map(async (comment) => {
        const replies = await Comment.find({ parentComment: comment._id })
          .populate("author", "username avatar")
          .sort({ createdAt: 1 });
        return { ...comment.toObject(), replies };
      }),
    );

    res.status(200).json({
      success: true,
      data: { comments: commentsWithReplies },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateComment = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  try {
    const { content } = req.body;

    if (!content) {
      res
        .status(400)
        .json({ success: false, message: "Comment content is required" });
      return;
    }

    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      res.status(404).json({ success: false, message: "Comment not found" });
      return;
    }

    if (comment.author.toString() !== req.user?._id.toString()) {
      res
        .status(403)
        .json({
          success: false,
          message: "Not authorized to update this comment",
        });
      return;
    }

    comment.content = content;
    await comment.save();
    await comment.populate("author", "username avatar");

    res.status(200).json({
      success: true,
      message: "Comment updated successfully",
      data: { comment },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteComment = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      res.status(404).json({ success: false, message: "Comment not found" });
      return;
    }

    if (comment.author.toString() !== req.user?._id.toString()) {
      res
        .status(403)
        .json({
          success: false,
          message: "Not authorized to delete this comment",
        });
      return;
    }

    const ideaId = comment.idea;

    await Comment.deleteMany({
      $or: [{ _id: req.params.id }, { parentComment: req.params.id }],
    });

    await Idea.findByIdAndUpdate(ideaId, { $inc: { commentCount: -1 } });

    res
      .status(200)
      .json({ success: true, message: "Comment deleted successfully" });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
