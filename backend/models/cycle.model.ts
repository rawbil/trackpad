import mongoose, { Document, Model, Schema, Types } from "mongoose";

export type PredictionMethod = "moving_average" | "weighted_average" | "manual";
export type CycleFrequency = "regular" | "irregular";

export interface ICycle extends Document {
  user: Types.ObjectId;
  start_date: Date;
  end_date?: Date;
  cycle_length: number;
  period_end_date?: Date;
  period_length: number;
  cycle_stage: "period" | "follicular" | "ovulation" | "luteal" | "unknown";
  fertile: boolean;
  cycle_frequency: CycleFrequency;
  predicted_ovulation_date?: Date;
  predicted_fertile_window_start?: Date;
  predicted_fertile_window_end?: Date;
  predicted_next_cycle_start?: Date;
  predicted_next_cycle_end?: Date;
  prediction_generated_at: Date;
  prediction_method: PredictionMethod;
  prediction_confidence?: number;
  is_active: boolean;
}

const cycleSchema: Schema<ICycle> = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    start_date: {
      type: Date,
      required: true,
    },
    end_date: {
      type: Date,
      required: false,
    },
    cycle_length: {
      type: Number,
      required: true,
      min: 15,
      max: 90,
    },
    period_length: {
      type: Number,
      required: true,
      min: 1,
      max: 14,
    },
    period_end_date: {
      type: Date,
      required: false,
    },
    fertile: {
      type: Boolean,
      default: false,
    },
    cycle_stage: {
      type: String,
      enum: ["period", "follicular", "ovulation", "luteal", "unknown"],
      default: "unknown",
    },
    cycle_frequency: {
      type: String,
      enum: ["regular", "irregular"],
      default: "regular",
    },
    predicted_fertile_window_start: {
      type: Date,
    },
    predicted_fertile_window_end: {
      type: Date,
    },
    predicted_ovulation_date: {
      type: Date,
    },
    predicted_next_cycle_start: {
      type: Date,
    },
    predicted_next_cycle_end: {
      type: Date,
    },
    prediction_generated_at: {
      type: Date,
      required: true,
      default: Date.now,
    },
    prediction_method: {
      type: String,
      enum: ["moving_average", "weighted_average", "manual"],
      required: true,
      default: "manual",
    },
    prediction_confidence: {
      type: Number,
      min: 0,
      max: 1,
      default: 0.4,
    },
    is_active: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

cycleSchema.index({ user: 1, start_date: -1 });
cycleSchema.index({ user: 1, is_active: 1 });

const cycleModel: Model<ICycle> = mongoose.model("Cycle", cycleSchema);
export default cycleModel;
