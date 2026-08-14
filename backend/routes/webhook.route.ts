import express from "express";
import clerkWebhook from "../controllers/webhook.controller";
import bodyParser from "body-parser";
const router = express.Router();

//*CLERK
router.post(
  "/clerk",
  bodyParser.raw({ type: "application/json" }),
  clerkWebhook,
);

export default router;
