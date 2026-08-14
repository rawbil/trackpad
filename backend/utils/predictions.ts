import { PredictionMethod } from "../models/cycle.model";

export interface PredictionInput {
  periodStartDate: Date;
  cycleLength: number;
  periodLength: number;
}

export interface PredictionResult {
  predicted_ovulation_date: Date;
  predicted_fertile_window_start: Date;
  predicted_fertile_window_end: Date;
  predicted_next_cycle_start: Date;
  predicted_next_cycle_end: Date;
  prediction_method: PredictionMethod;
  prediction_confidence: number;
  prediction_generated_at: Date;
}

export const normaliseCycleLength = (value: number) => {
  if (!Number.isFinite(value)) {
    return 28;
  }

  return Math.min(Math.max(Math.round(value), 15), 90);
};

export const normalisePeriodLength = (value: number) => {
  if (!Number.isFinite(value)) {
    return 5;
  }

  return Math.min(Math.max(Math.round(value), 1), 14);
};
