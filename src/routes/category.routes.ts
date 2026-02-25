import { Router } from "express";
import {
  createCategory,
  getCategories,
  getCategory,
  updateCategory,
  deleteCategory,
} from "../controllers/category.controller";
import protect from "../middleware/auth.middleware";

const router = Router();

router.get("/", getCategories);
router.get("/:id", getCategory);
router.post("/", protect, createCategory);
router.patch("/:id", protect, updateCategory);
router.delete("/:id", protect, deleteCategory);

export default router;
