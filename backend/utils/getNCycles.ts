import { Types } from "mongoose";
import cycleModel from "../models/cycle.model";

export const getNCycles = async (userId: string | Types.ObjectId, limit = 3) => {
  return cycleModel
    .find({
      user: userId,
      cycle_length: { $exists: true },
      is_active: false,
    })
    .sort({ start_date: -1 })
    .limit(limit);
};
