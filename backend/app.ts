import cookieParser from "cookie-parser";
import express, { NextFunction, Request, Response } from "express";
import { clerkMiddleware } from "@clerk/express";

import userRouter from "./routes/user.route";
import webhookRouter from "./routes/webhook.route";
import cycleRouter from "./routes/cycle.route";

export const app = express();
import cors from "cors";
require("dotenv").config();

// clerk middleware
app.use(clerkMiddleware());
// app.use(requireAuth())

app.use("/api/webhook", webhookRouter);
//body-parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

//cookie-parser
app.use(cookieParser());

//cors config
const corsOptions = {
  origin: process.env.ORIGIN || "http://localhost:5173",
  credentials: true,
  methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
  allowedHeaders:
    "Origin, X-Requested-With, Content-Type, Accept, Authorization",
};
app.use(cors(corsOptions));

//* ROUTES
app.use("/api/user", userRouter);
app.use("/api/cycle", cycleRouter);

app.get("/", (req, res) => {
  res.status(200).json({ ok: true, message: "Trackpad API is running." });
});

app.use((req: Request, res: Response, next: NextFunction) => {
  res.status(404).json({
    success: false,
    message: `oops.. the route: ${req.originalUrl} not found`,
  });
});

app.use((error: any, req: Request, res: Response, next: NextFunction) => {
  console.error(error);

  if (error.message === "Unauthorized") {
    return res.status(401).json({ success: false, message: error.message });
  }

  return res.status(error.statusCode || 500).json({
    success: false,
    message: error.message || "Internal server error",
  });
});
