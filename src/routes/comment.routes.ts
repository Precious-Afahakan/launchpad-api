import { Router } from "express";
import {
  createComment,
  getComments,
  updateComment,
  deleteComment,
} from "../controllers/comment.controller";
import protect from "../middleware/auth.middleware";

const router = Router();

router.get("/idea/:ideaId", getComments);
router.post("/idea/:ideaId", protect, createComment);
router.patch("/:id", protect, updateComment);
router.delete("/:id", protect, deleteComment);

export default router;
