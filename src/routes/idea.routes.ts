import { Router } from "express";
import {
  createIdea,
  getIdeas,
  getIdea,
  updateIdea,
  deleteIdea,
  voteIdea,
  getTrending,
} from "../controllers/idea.controller";
import protect from "../middleware/auth.middleware";

const router = Router();

router.get("/", getIdeas);
router.get("/trending", getTrending);
router.get("/:id", getIdea);
router.post("/", protect, createIdea);
router.patch("/:id", protect, updateIdea);
router.delete("/:id", protect, deleteIdea);
router.post("/:id/vote", protect, voteIdea);

export default router;
