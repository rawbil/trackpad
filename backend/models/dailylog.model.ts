import mongoose, { Document, Model, Schema, Types } from "mongoose";

export type FlowLevel = "none" | "spotting" | "light" | "medium" | "heavy";
export type CervicalMucus =
  | "dry"
  | "sticky"
  | "creamy"
  | "watery"
  | "egg_white";

export const VALID_SYMPTOMS = [
  "cramps",
  "bloating",
  "headache",
  "backache",
  "breast_tenderness",
  "nausea",
  "fatigue",
  "acne",
  "spotting",
  "insomnia",
] as const;

export const VALID_MOODS = [
  "happy",
  "sad",
  "anxious",
  "irritable",
  "calm",
  "energetic",
  "depressed",
  "emotional",
  "focused",
] as const;

export interface IDailyLog extends Document {
  user: Types.ObjectId;
  cycle: Types.ObjectId;
  date: Date;
  flow_level?: FlowLevel;
  symptoms: string[];
  mood?: string[];
  notes?: string;
  temperature?: number;
  cervical_mucus?: CervicalMucus;
}

const dailyLogSchema = new Schema<IDailyLog>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    cycle: { type: Schema.Types.ObjectId, ref: "Cycle", required: true },
    date: { type: Date, required: true },

    flow_level: {
      type: String,
      enum: ["none", "spotting", "light", "medium", "heavy"],
    },
    symptoms: {
      type: [String],
      enum: VALID_SYMPTOMS,
      default: [],
    },
    mood: {
      type: [String],
      enum: VALID_MOODS,
      default: [],
    },
    notes: { type: String, maxlength: 500 },
    temperature: { type: Number, min: 35, max: 42 },
    cervical_mucus: {
      type: String,
      enum: ["dry", "sticky", "creamy", "watery", "egg_white"],
    },
  },
  { timestamps: true }
);

// One log per user per day
dailyLogSchema.index({ user: 1, date: -1 });
dailyLogSchema.index({ cycle: 1, date: 1 });
dailyLogSchema.index({ user: 1, cycle: 1, date: 1 }, { unique: true });

const DailyLogModel: Model<IDailyLog> = mongoose.model("DailyLog", dailyLogSchema);
export default DailyLogModel;