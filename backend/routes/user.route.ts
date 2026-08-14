import express from "express";
import { requireAuth } from "@clerk/express";
import {
  getCurrentUserProfile,
  upsertCurrentUserProfile,
} from "../controllers/user.controller";

const router = express.Router();

router.use(requireAuth());
router.get("/me", getCurrentUserProfile);
router.put("/profile", upsertCurrentUserProfile);

export default router;
