import express from "express";
import { requireAuth } from "@clerk/express";
import {
  createCycle,
  getCycleHistory,
  getDashboard,
  getDoctorReport,
  getInsights,
  upsertDailyLog,
} from "../controllers/cycle.controller";

const router = express.Router();

router.use(requireAuth());
router.get("/dashboard", getDashboard);
router.get("/history", getCycleHistory);
router.get("/insights", getInsights);
router.get("/report", getDoctorReport);
router.post("/", createCycle);
router.put("/logs", upsertDailyLog);

export default router;
