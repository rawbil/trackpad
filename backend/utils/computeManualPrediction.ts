import { addDays } from "date-fns";
import { PredictionInput, PredictionResult } from "./predictions";

export const computeManualPrediction = (
  input: PredictionInput,
): PredictionResult => {
  const cycleLength = Math.min(Math.max(input.cycleLength, 15), 90);
  const periodLength = Math.min(Math.max(input.periodLength, 1), 14);

const ovulationDay = Math.min(14, cycleLength);

// fertile window = 5 days BEFORE ovulation + 5 days AFTER ovulation
const fertileWindowStartDay = Math.max(ovulationDay - 5, 1);
const fertileWindowEndDay = Math.min(ovulationDay + 5, cycleLength);

  const predicted_ovulation_date = addDays(
    input.periodStartDate,
    ovulationDay - 1,
  );

  const predicted_fertile_window_start = addDays(
    input.periodStartDate,
    fertileWindowStartDay - 1,
  );

  const predicted_fertile_window_end = addDays(
    input.periodStartDate,
    fertileWindowEndDay - 1,
  );

  const predicted_next_cycle_start = addDays(
    input.periodStartDate,
    cycleLength,
  );

  const predicted_next_cycle_end = addDays(
    predicted_next_cycle_start,
    periodLength - 1,
  );

  return {
    predicted_ovulation_date,
    predicted_fertile_window_start,
    predicted_fertile_window_end,
    predicted_next_cycle_start,
    predicted_next_cycle_end,
    prediction_method: "manual",
    prediction_confidence: 0.4,
    prediction_generated_at: new Date(),
  };
};