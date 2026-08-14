import mongoose, { Document, Model, Schema } from "mongoose";
import { CycleFrequency } from "./cycle.model";

export interface IUser extends Document {
  username: string;
  email: string;
  password?: string | null;
  clerkId: string;
  average_cycle_length: number;
  average_period_length: number;
  cycle_frequency: CycleFrequency;
  tracks_symptoms: boolean;
  tracks_temperature: boolean;
  tracks_cervical_mucus: boolean;
  onboarding_completed: boolean;
  timezone?: string;
}

const userSchema: Schema<IUser> = new Schema(
  {
    clerkId: {
      type: String,
      required: true,
      unique: true,
    },
    username: {
      type: String,
      trim: true,
      default: "Cycle Keeper",
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    password: {
      type: String,
      required: false,
      default: null,
    },
    average_cycle_length: {
      type: Number,
      default: 28,
      min: 15,
      max: 90,
    },
    average_period_length: {
      type: Number,
      default: 5,
      min: 1,
      max: 14,
    },
    cycle_frequency: {
      type: String,
      enum: ["regular", "irregular"],
      default: "regular",
    },
    tracks_symptoms: {
      type: Boolean,
      default: true,
    },
    tracks_temperature: {
      type: Boolean,
      default: false,
    },
    tracks_cervical_mucus: {
      type: Boolean,
      default: false,
    },
    onboarding_completed: {
      type: Boolean,
      default: false,
    },
    timezone: {
      type: String,
      required: false,
    },
  },
  { timestamps: true },
);

const userModel: Model<IUser> = mongoose.model("User", userSchema);
export default userModel;
