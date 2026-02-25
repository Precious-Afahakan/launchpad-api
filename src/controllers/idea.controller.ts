import { Request, Response } from "express";
import Idea from "../models/Idea.model";
import { AuthRequest } from "../types";

const calculateTrendingScore = (voteCount: number, createdAt: Date): number => {
  const ageInHours = (Date.now() - createdAt.getTime()) / (1000 * 60 * 60);
  return voteCount / Math.pow(ageInHours + 2, 1.5);
};

export const createIdea = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  try {
    const { title, description, category, tags } = req.body;

    if (!title || !description || !category) {
      res
        .status(400)
        .json({
          success: false,
          message: "Title, description and category are required",
        });
      return;
    }

    const idea = await Idea.create({
      title,
      description,
      category,
      tags: tags || [],
      author: req.user?._id,
    });

    await idea.populate(["author", "category"]);

    res.status(201).json({
      success: true,
      message: "Idea created successfully",
      data: { idea },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getIdeas = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      category,
      tags,
      sort = "newest",
      search,
      page = "1",
      limit = "10",
    } = req.query;

    const filter: any = { status: "active" };

    if (category) filter.category = category;
    if (tags) filter.tags = { $in: (tags as string).split(",") };
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    const sortOptions: any = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      most_voted: { voteCount: -1 },
      trending: { trendingScore: -1 },
    };

    const sortBy = sortOptions[sort as string] || sortOptions.newest;
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    const [ideas, total] = await Promise.all([
      Idea.find(filter)
        .sort(sortBy)
        .skip(skip)
        .limit(limitNum)
        .populate("author", "username avatar")
        .populate("category", "name slug"),
      Idea.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: {
        ideas,
        pagination: {
          total,
          page: pageNum,
          limit: limitNum,
          pages: Math.ceil(total / limitNum),
        },
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getIdea = async (req: Request, res: Response): Promise<void> => {
  try {
    const idea = await Idea.findById(req.params.id)
      .populate("author", "username avatar bio")
      .populate("category", "name slug");

    if (!idea) {
      res.status(404).json({ success: false, message: "Idea not found" });
      return;
    }

    res.status(200).json({ success: true, data: { idea } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateIdea = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  try {
    const idea = await Idea.findById(req.params.id);

    if (!idea) {
      res.status(404).json({ success: false, message: "Idea not found" });
      return;
    }

    if (idea.author.toString() !== req.user?._id.toString()) {
      res
        .status(403)
        .json({
          success: false,
          message: "Not authorized to update this idea",
        });
      return;
    }

    const { title, description, category, tags, status } = req.body;

    const updated = await Idea.findByIdAndUpdate(
      req.params.id,
      { title, description, category, tags, status },
      { new: true, runValidators: true },
    ).populate(["author", "category"]);

    res.status(200).json({
      success: true,
      message: "Idea updated successfully",
      data: { idea: updated },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteIdea = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  try {
    const idea = await Idea.findById(req.params.id);

    if (!idea) {
      res.status(404).json({ success: false, message: "Idea not found" });
      return;
    }

    if (idea.author.toString() !== req.user?._id.toString()) {
      res
        .status(403)
        .json({
          success: false,
          message: "Not authorized to delete this idea",
        });
      return;
    }

    await idea.deleteOne();

    res
      .status(200)
      .json({ success: true, message: "Idea deleted successfully" });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const voteIdea = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  try {
    const idea = await Idea.findById(req.params.id);

    if (!idea) {
      res.status(404).json({ success: false, message: "Idea not found" });
      return;
    }

    const userId = req.user?._id;
    const hasVoted = idea.votes.some(
      (id) => id.toString() === userId?.toString(),
    );

    if (hasVoted) {
      idea.votes = idea.votes.filter(
        (id) => id.toString() !== userId?.toString(),
      );
      idea.voteCount = idea.votes.length;
    } else {
      idea.votes.push(userId!);
      idea.voteCount = idea.votes.length;
    }

    idea.trendingScore = calculateTrendingScore(
      idea.voteCount,
      idea.createdAt as Date,
    );
    await idea.save();

    res.status(200).json({
      success: true,
      message: hasVoted ? "Vote removed" : "Idea voted successfully",
      data: { voteCount: idea.voteCount, hasVoted: !hasVoted },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getTrending = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const ideas = await Idea.find({ status: "active" })
      .sort({ trendingScore: -1 })
      .limit(10)
      .populate("author", "username avatar")
      .populate("category", "name slug");

    res.status(200).json({ success: true, data: { ideas } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
