import { getAuth } from "@clerk/express";
import { Request } from "express";
import userModel from "../models/user.model";

export const resolveCurrentUser = async (req: Request) => {
  const auth = getAuth(req);
  const clerkId = auth.userId;

  if (!clerkId) {
    throw new Error("Unauthorized");
  }

  const sessionClaims = (auth.sessionClaims ?? {}) as Record<string, unknown>;
  const email =
    typeof sessionClaims.email === "string"
      ? sessionClaims.email
      : `${clerkId}@trackpad.local`;
  const fallbackUsername =
    typeof sessionClaims.username === "string"
      ? sessionClaims.username
      : email.split("@")[0];

  const user = await userModel.findOneAndUpdate(
    { clerkId },
    {
      $setOnInsert: {
        clerkId,
        email,
        username: fallbackUsername,
      },
    },
    {
      new: true,
      upsert: true,
      setDefaultsOnInsert: true,
    },
  );

  return user;
};
