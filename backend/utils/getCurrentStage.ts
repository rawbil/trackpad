import { differenceInCalendarDays, startOfDay } from "date-fns";
import { ICycle } from "../models/cycle.model";

export const getCurrentStage = (
  cycle: Pick<ICycle, "start_date" | "period_length" | "cycle_length">,
  referenceDate = new Date(),
): ICycle["cycle_stage"] => {
  const cycleStartDate = startOfDay(cycle.start_date);
  const today = startOfDay(referenceDate);

  const dayOfCycle =
    differenceInCalendarDays(today, cycleStartDate) + 1;

  if (dayOfCycle <= 0) {
    return "unknown";
  }

  const cycleLength = cycle.cycle_length ?? 28;
  const periodLength = cycle.period_length ?? 5;

  // ✅ Day 14 ovulation rule (from your README logic)
  const ovulationDay = Math.min(14, cycleLength);

  // ✅ 1. PERIOD (Day 1 → periodLength)
  if (dayOfCycle >= 1 && dayOfCycle <= periodLength) {
    return "period";
  }

  // ✅ 2. OVULATION (Day 14)
  if (dayOfCycle === ovulationDay) {
    return "ovulation";
  }

  // ✅ 3. FOLLICULAR (after period → before ovulation)
  if (dayOfCycle < ovulationDay) {
    return "follicular";
  }

  // ✅ 4. LUTEAL (after ovulation → end of cycle)
  if (dayOfCycle <= cycleLength) {
    return "luteal";
  }

  return "unknown";
};