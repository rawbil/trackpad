import { NextFunction, Request, Response } from "express";
import { resolveCurrentUser } from "../utils/resolveCurrentUser";
import { normaliseCycleLength, normalisePeriodLength } from "../utils/predictions";

export const getCurrentUserProfile = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const user = await resolveCurrentUser(req);

    return res.status(200).json({
      success: true,
      data: {
        id: user._id,
        username: user.username,
        email: user.email,
        average_cycle_length: user.average_cycle_length,
        average_period_length: user.average_period_length,
        cycle_frequency: user.cycle_frequency,
        tracks_symptoms: user.tracks_symptoms,
        tracks_temperature: user.tracks_temperature,
        tracks_cervical_mucus: user.tracks_cervical_mucus,
        onboarding_completed: user.onboarding_completed,
        timezone: user.timezone,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const upsertCurrentUserProfile = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const user = await resolveCurrentUser(req);

    if (typeof req.body.username === "string" && req.body.username.trim()) {
      user.username = req.body.username.trim();
    }

    if (typeof req.body.email === "string" && req.body.email.trim()) {
      user.email = req.body.email.trim();
    }

    user.average_cycle_length = normaliseCycleLength(
      Number(req.body.average_cycle_length ?? user.average_cycle_length),
    );
    user.average_period_length = normalisePeriodLength(
      Number(req.body.average_period_length ?? user.average_period_length),
    );
    user.cycle_frequency =
      req.body.cycle_frequency === "irregular" ? "irregular" : "regular";
    user.tracks_symptoms = Boolean(req.body.tracks_symptoms ?? user.tracks_symptoms);
    user.tracks_temperature = Boolean(
      req.body.tracks_temperature ?? user.tracks_temperature,
    );
    user.tracks_cervical_mucus = Boolean(
      req.body.tracks_cervical_mucus ?? user.tracks_cervical_mucus,
    );
    user.timezone =
      typeof req.body.timezone === "string" && req.body.timezone.trim()
        ? req.body.timezone.trim()
        : user.timezone;
    user.onboarding_completed = Boolean(
      req.body.onboarding_completed ?? user.onboarding_completed,
    );

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Profile updated.",
      data: {
        id: user._id,
        username: user.username,
        email: user.email,
        average_cycle_length: user.average_cycle_length,
        average_period_length: user.average_period_length,
        cycle_frequency: user.cycle_frequency,
        tracks_symptoms: user.tracks_symptoms,
        tracks_temperature: user.tracks_temperature,
        tracks_cervical_mucus: user.tracks_cervical_mucus,
        onboarding_completed: user.onboarding_completed,
        timezone: user.timezone,
      },
    });
  } catch (error) {
    next(error);
  }
};
