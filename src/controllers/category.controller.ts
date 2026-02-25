import { Request, Response } from "express";
import Category from "../models/Category.model";
import { AuthRequest } from "../types";

export const createCategory = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { name, description, icon } = req.body;

    if (!name) {
      res
        .status(400)
        .json({ success: false, message: "Category name is required" });
      return;
    }

    const slug = name.toLowerCase().replace(/\s+/g, "-");

    const existing = await Category.findOne({ $or: [{ name }, { slug }] });
    if (existing) {
      res
        .status(400)
        .json({ success: false, message: "Category already exists" });
      return;
    }

    const category = await Category.create({ name, slug, description, icon });

    res.status(201).json({
      success: true,
      message: "Category created successfully",
      data: { category },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getCategories = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.status(200).json({
      success: true,
      data: { categories },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getCategory = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      res.status(404).json({ success: false, message: "Category not found" });
      return;
    }
    res.status(200).json({ success: true, data: { category } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateCategory = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { name, description, icon } = req.body;
    const slug = name ? name.toLowerCase().replace(/\s+/g, "-") : undefined;

    const category = await Category.findByIdAndUpdate(
      req.params.id,
      { name, slug, description, icon },
      { new: true, runValidators: true },
    );

    if (!category) {
      res.status(404).json({ success: false, message: "Category not found" });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Category updated successfully",
      data: { category },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteCategory = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) {
      res.status(404).json({ success: false, message: "Category not found" });
      return;
    }
    res
      .status(200)
      .json({ success: true, message: "Category deleted successfully" });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
