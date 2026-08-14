import { NextFunction, Request, Response } from "express";
import {
  Webhook,
  WebhookRequiredHeaders,
  WebhookUnbrandedRequiredHeaders,
} from "svix";
import userModel from "../models/user.model";

const CLERK_WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET as string;

export default async function clerkWebhook(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!CLERK_WEBHOOK_SECRET) {
      throw new Error("Webhook secret needed");
    }

    const payload = req.body;
    const headers = req.headers;
    const wh = new Webhook(CLERK_WEBHOOK_SECRET);
    const evt = wh.verify(
      payload,
      headers as
        | WebhookRequiredHeaders
        | WebhookUnbrandedRequiredHeaders
        | Record<string, string>,
    ) as {
      type: string;
      data: {
        id: string;
        username?: string;
        email_addresses?: Array<{ email_address: string }>;
      };
    };

    const email =
      evt.data.email_addresses?.[0]?.email_address ??
      `${evt.data.id}@trackpad.local`;
    const username = evt.data.username ?? email.split("@")[0];

    if (evt.type === "user.created") {
      const newUser = await userModel.findOneAndUpdate(
        { clerkId: evt.data.id },
        {
          clerkId: evt.data.id,
          username,
          email,
        },
        {
          new: true,
          upsert: true,
          setDefaultsOnInsert: true,
        },
      );

      return res
        .status(201)
        .json({ success: true, message: "User created.", data: newUser });
    }

    if (evt.type === "user.updated") {
      const updatedUser = await userModel.findOneAndUpdate(
        { clerkId: evt.data.id },
        {
          username,
          email,
        },
        { new: true },
      );

      return res
        .status(200)
        .json({ success: true, message: "User updated.", data: updatedUser });
    }

    if (evt.type === "user.deleted") {
      await userModel.findOneAndDelete({ clerkId: evt.data.id });

      return res.status(200).json({
        success: true,
        message: `User ${email} deleted.`,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Webhook received.",
    });
  } catch (error) {
    next(error);
  }
}
