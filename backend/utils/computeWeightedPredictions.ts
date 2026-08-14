import { ICycle } from "../models/cycle.model";
import { computeManualPrediction } from "./computeManualPrediction";
import { PredictionResult } from "./predictions";

export const computeWeightedPredictions = (
  periodStartDate: Date,
  periodLength: number,
  recentCycles: ICycle[],
): PredictionResult => {
  const weights = [0.5, 0.3, 0.2];
  const validCycles = recentCycles
    .filter((cycle) => typeof cycle.cycle_length === "number")
    .slice(0, 3);
  const cycleLengths = validCycles.map((cycle) => cycle.cycle_length);
  let cycleLength = 28;
  let confidence = 0.4;

  if (cycleLengths.length) {
    const usedWeights = weights.slice(0, cycleLengths.length);
    const totalWeight = usedWeights.reduce((sum, value) => sum + value, 0);
    cycleLength = Math.round(
      cycleLengths.reduce(
        (sum, value, index) => sum + value * usedWeights[index],
        0,
      ) / totalWeight,
    );

    const average =
      cycleLengths.reduce((sum, value) => sum + value, 0) / cycleLengths.length;
    const variance =
      cycleLengths.reduce((sum, value) => sum + (value - average) ** 2, 0) /
      cycleLengths.length;
    const stabilityBonus = Math.max(0, 0.22 - Math.sqrt(variance) * 0.02);
    confidence = Math.min(0.9, 0.48 + cycleLengths.length * 0.1 + stabilityBonus);
  }

  const predictions = computeManualPrediction({
    periodStartDate,
    cycleLength,
    periodLength,
  });

  return {
    ...predictions,
    prediction_method: validCycles.length >= 2 ? "weighted_average" : "manual",
    prediction_confidence: Number(confidence.toFixed(2)),
  };
};
