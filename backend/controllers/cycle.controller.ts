import { getAuth } from "@clerk/express";
import { NextFunction, Request, Response } from "express";
import {
  addDays,
  differenceInCalendarDays,
  endOfMonth,
  format,
  isWithinInterval,
  parseISO,
  startOfDay,
  startOfMonth,
} from "date-fns";
import cycleModel, { ICycle } from "../models/cycle.model";
import DailyLogModel, {
  IDailyLog,
  VALID_MOODS,
  VALID_SYMPTOMS,
} from "../models/dailylog.model";
import { computeManualPrediction } from "../utils/computeManualPrediction";
import { computeWeightedPredictions } from "../utils/computeWeightedPredictions";
import { getCurrentStage } from "../utils/getCurrentStage";
import { getNCycles } from "../utils/getNCycles";
import {
  normaliseCycleLength,
  normalisePeriodLength,
} from "../utils/predictions";
import { resolveCurrentUser } from "../utils/resolveCurrentUser";

const ALLOWED_FLOW_LEVELS = ["none", "spotting", "light", "medium", "heavy"];
const ALLOWED_MUCUS = ["dry", "sticky", "creamy", "watery", "egg_white"];

const mean = (values: number[]) => {
  if (!values.length) {
    return 0;
  }

  return values.reduce((sum, value) => sum + value, 0) / values.length;
};

const clampValue = (value: number, min: number, max: number) => {
  return Math.min(Math.max(value, min), max);
};

const getFertilitySignalBonus = (logs: Array<{ cervical_mucus?: string }>) => {
  return logs.reduce((score, log) => {
    if (log.cervical_mucus === "egg_white") {
      return score + 0.08;
    }

    if (log.cervical_mucus === "watery") {
      return score + 0.04;
    }

    return score;
  }, 0);
};

const getCycleVariance = (cycleLengths: number[]) => {
  if (cycleLengths.length <= 1) {
    return 0;
  }

  const average = mean(cycleLengths);
  const variance =
    cycleLengths.reduce((sum, value) => sum + (value - average) ** 2, 0) /
    cycleLengths.length;

  return Math.sqrt(variance);
};

const parseDateInput = (value: unknown, fallback?: Date) => {
  if (!value) {
    return fallback;
  }

  if (value instanceof Date) {
    return startOfDay(value);
  }

  if (typeof value === "string") {
    const parsed = parseISO(value);

    if (!Number.isNaN(parsed.getTime())) {
      return startOfDay(parsed);
    }
  }

  return null;
};

const getDerivedCyclePredictions = (
  cycle: Pick<ICycle, "start_date" | "cycle_length" | "period_length">,
) =>
  computeManualPrediction({
    periodStartDate: startOfDay(cycle.start_date),
    cycleLength: normaliseCycleLength(cycle.cycle_length),
    periodLength: normalisePeriodLength(cycle.period_length),
  });

const getCalendarStatus = (cycle: ICycle, date: Date) => {
  const cycleStart = startOfDay(cycle.start_date);
  const predictions = getDerivedCyclePredictions(cycle);

  const cycleLength = normaliseCycleLength(cycle.cycle_length);
  const periodLength = normalisePeriodLength(cycle.period_length);

  const dayOfCycle = differenceInCalendarDays(startOfDay(date), cycleStart) + 1;

  const ovulationDate = startOfDay(predictions.predicted_ovulation_date);
  const nextCycleStart = startOfDay(predictions.predicted_next_cycle_start);

  if (dayOfCycle <= 0) return null;

  // 🧠 OVULATION MUST WIN ALWAYS (inside cycle range only)
  if (
    differenceInCalendarDays(date, ovulationDate) === 0 &&
    dayOfCycle <= cycleLength
  ) {
    return "ovulation";
  }

  if (differenceInCalendarDays(date, nextCycleStart) === 0) {
    return "predicted-period";
  }

  if (dayOfCycle > cycleLength) return null;

  if (dayOfCycle <= periodLength) return "period";

  if (date < ovulationDate) return "follicular";

  return "luteal";
};

const isDateInFertileWindow = (cycle: ICycle, date: Date) => {
  const predictions = getDerivedCyclePredictions(cycle);

const ovulationDate = startOfDay(predictions.predicted_ovulation_date);

const fertileStart = addDays(ovulationDate, -5);
const fertileEnd = addDays(ovulationDate, 5);

return isWithinInterval(startOfDay(date), {
  start: fertileStart,
  end: fertileEnd,
});
};

const getFertileWindowPosition = (cycle: ICycle, date: Date) => {
  const predictions = getDerivedCyclePredictions(cycle);

  if (!isDateInFertileWindow(cycle, date)) {
    return null;
  }

  const ovulationDate = startOfDay(predictions.predicted_ovulation_date);

  if (differenceInCalendarDays(date, ovulationDate) === 0) {
    return "ovulation";
  }

  if (date < ovulationDate) {
    return "before-ovulation";
  }

  return "after-ovulation";
};

const getCalendarStatusPriority = (
  status: ReturnType<typeof getCalendarStatus>,
) => {
  switch (status) {
    case "period":
      return 5;
    case "ovulation":
      return 4;
    case "follicular":
      return 3;
    case "luteal":
      return 2;
    default:
      return 0;
  }
};

const buildCycleSummary = (
  cycle: ICycle | null,
  referenceDate = new Date(),
) => {
  if (!cycle) {
    return null;
  }

  const stage = getCurrentStage(cycle, referenceDate);
  const derivedPredictions = getDerivedCyclePredictions(cycle);
  const today = startOfDay(referenceDate);
  const dayOfCycle =
    differenceInCalendarDays(today, startOfDay(cycle.start_date)) + 1;
  const nextPeriodInDays = differenceInCalendarDays(
    startOfDay(derivedPredictions.predicted_next_cycle_start),
    today,
  );
  const fertileNow = isDateInFertileWindow(cycle, today);

  return {
    id: cycle._id,
    start_date: cycle.start_date,
    end_date: cycle.end_date,
    period_end_date: cycle.period_end_date,
    cycle_length: cycle.cycle_length,
    period_length: cycle.period_length,
    cycle_stage: stage,
    fertile: fertileNow,
    cycle_frequency: cycle.cycle_frequency,
    predicted_ovulation_date: derivedPredictions.predicted_ovulation_date,
    predicted_fertile_window_start:
      derivedPredictions.predicted_fertile_window_start,
    predicted_fertile_window_end:
      derivedPredictions.predicted_fertile_window_end,
    predicted_next_cycle_start: derivedPredictions.predicted_next_cycle_start,
    predicted_next_cycle_end: derivedPredictions.predicted_next_cycle_end,
    prediction_generated_at: cycle.prediction_generated_at,
    prediction_method: cycle.prediction_method,
    prediction_confidence: cycle.prediction_confidence,
    is_active: cycle.is_active,
    day_of_cycle: dayOfCycle,
    days_until_next_period: nextPeriodInDays,
  };
};

const buildMetrics = (cycles: ICycle[], logs: IDailyLog[]) => {
  const completedCycles = cycles.filter((cycle) => !cycle.is_active);
  const cycleLengths = completedCycles
    .map((cycle) => cycle.cycle_length)
    .filter((length): length is number => typeof length === "number");
  const periodLengths = cycles
    .map((cycle) => cycle.period_length)
    .filter((length): length is number => typeof length === "number");
  const cycleVariance = getCycleVariance(cycleLengths);
  const topSymptomsMap = new Map<string, number>();
  const topMoodsMap = new Map<string, number>();

  logs.forEach((log) => {
    log.symptoms.forEach((symptom) => {
      topSymptomsMap.set(symptom, (topSymptomsMap.get(symptom) ?? 0) + 1);
    });
    (log.mood ?? []).forEach((mood) => {
      topMoodsMap.set(mood, (topMoodsMap.get(mood) ?? 0) + 1);
    });
  });

  const topSymptoms = [...topSymptomsMap.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, value]) => ({ name, value }));
  const topMoods = [...topMoodsMap.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, value]) => ({ name, value }));

  return {
    completed_cycle_count: completedCycles.length,
    average_cycle_length: Math.round(mean(cycleLengths) || 28),
    average_period_length: Math.round(mean(periodLengths) || 5),
    cycle_variance: Number(cycleVariance.toFixed(2)),
    tracked_log_count: logs.length,
    top_symptoms: topSymptoms,
    top_moods: topMoods,
  };
};

const buildCalendarDays = (
  cycles: ICycle[],
  logs: IDailyLog[],
  monthStart: Date,
) => {
  const monthEnd = endOfMonth(monthStart);
  const logMap = new Map(
    logs.map((log) => [format(startOfDay(log.date), "yyyy-MM-dd"), log]),
  );
  const days: Array<{
    date: string;
    status: string | null;
    fertile_window: boolean;
    fertile_window_position:
      | "before-ovulation"
      | "ovulation"
      | "after-ovulation"
      | null;
    log: {
      flow_level?: string;
      symptoms: string[];
      mood: string[];
    } | null;
  }> = [];

  for (
    let cursor = startOfDay(monthStart);
    cursor <= monthEnd;
    cursor = addDays(cursor, 1)
  ) {
    const selectedDay = cycles.reduce<{
      cycle: ICycle | null;
      status: ReturnType<typeof getCalendarStatus>;
    }>(
      (selected, cycle) => {
        const candidate = getCalendarStatus(cycle, cursor);

        if (
          getCalendarStatusPriority(candidate) >
          getCalendarStatusPriority(selected.status)
        ) {
          return {
            cycle,
            status: candidate,
          };
        }

        return selected;
      },
      {
        cycle: null,
        status: null,
      },
    );

    // 🧠 NEW: Handle predicted next cycle OUTSIDE cycle loop
    let finalStatus = selectedDay.status;

    if (!finalStatus) {
      for (const cycle of cycles) {
        const predictions = getDerivedCyclePredictions(cycle);

        if (
          differenceInCalendarDays(
            startOfDay(predictions.predicted_next_cycle_start),
            cursor,
          ) === 0
        ) {
          finalStatus = "predicted-period";
          break;
        }
      }
    }

    const log = logMap.get(format(cursor, "yyyy-MM-dd"));

    days.push({
      date: format(cursor, "yyyy-MM-dd"),
      status: finalStatus,
      fertile_window: selectedDay.cycle
        ? isDateInFertileWindow(selectedDay.cycle, cursor)
        : false,
      fertile_window_position: selectedDay.cycle
        ? getFertileWindowPosition(selectedDay.cycle, cursor)
        : null,
      log: log
        ? {
            flow_level: log.flow_level,
            symptoms: log.symptoms,
            mood: log.mood ?? [],
          }
        : null,
    });
  }

  return days;
};

const closePreviousActiveCycle = async (
  userId: string,
  nextCycleStartDate: Date,
) => {
  const activeCycle = await cycleModel
    .findOne({
      user: userId,
      is_active: true,
    })
    .sort({ start_date: -1 });

  if (!activeCycle) {
    return null;
  }

  if (startOfDay(activeCycle.start_date) >= nextCycleStartDate) {
    return null;
  }

  const computedCycleLength = clampValue(
    differenceInCalendarDays(
      nextCycleStartDate,
      startOfDay(activeCycle.start_date),
    ),
    1,
    90,
  );

  activeCycle.is_active = false;
  activeCycle.end_date = addDays(nextCycleStartDate, -1);
  activeCycle.cycle_length = computedCycleLength;
  activeCycle.period_end_date =
    activeCycle.period_end_date ??
    addDays(
      activeCycle.start_date,
      normalisePeriodLength(activeCycle.period_length) - 1,
    );
  activeCycle.cycle_stage = getCurrentStage(activeCycle, activeCycle.end_date);
  await activeCycle.save();

  return activeCycle;
};

export const createCycle = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { userId } = getAuth(req);

    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const user = await resolveCurrentUser(req);
    const startDate = parseDateInput(req.body.start_date);
    const periodLength = normalisePeriodLength(
      Number(req.body.period_length ?? user.average_period_length),
    );
    const cycleLength = normaliseCycleLength(
      Number(req.body.cycle_length ?? user.average_cycle_length),
    );

    if (!startDate) {
      return res
        .status(400)
        .json({ success: false, message: "A valid start_date is required." });
    }

    await closePreviousActiveCycle(String(user._id), startDate);

    const recentCycles = await getNCycles(String(user._id));
    const predictions = computeWeightedPredictions(
      startDate,
      periodLength,
      recentCycles,
    );

    const cycle = await cycleModel.create({
      user: user._id,
      start_date: startDate,
      cycle_length: cycleLength,
      period_length: periodLength,
      period_end_date:
        parseDateInput(req.body.period_end_date) ??
        addDays(startDate, periodLength - 1),
      cycle_stage: "period",
      fertile: false,
      cycle_frequency: req.body.cycle_frequency ?? user.cycle_frequency,
      ...predictions,
      is_active: true,
    });

    user.average_cycle_length = cycleLength;
    user.average_period_length = periodLength;
    user.cycle_frequency = req.body.cycle_frequency ?? user.cycle_frequency;
    user.onboarding_completed = true;
    await user.save();

    return res.status(201).json({
      success: true,
      message: "Cycle saved successfully.",
      data: buildCycleSummary(cycle),
    });
  } catch (error) {
    next(error);
  }
};

export const getDashboard = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const user = await resolveCurrentUser(req);
    const today = startOfDay(new Date());
    const month =
      typeof req.query.month === "string" ? req.query.month : undefined;
    const monthStart =
      parseDateInput(month ? `${month}-01` : undefined, startOfMonth(today)) ??
      startOfMonth(today);
    const monthEnd = endOfMonth(monthStart);
    const [activeCycle, cycles, logs, todayLog] = await Promise.all([
      cycleModel
        .findOne({ user: user._id, is_active: true })
        .sort({ start_date: -1 }),
      cycleModel.find({ user: user._id }).sort({ start_date: -1 }).limit(12),
      DailyLogModel.find({
        user: user._id,
        date: {
          $gte: monthStart,
          $lte: monthEnd,
        },
      }).sort({ date: 1 }),
      DailyLogModel.findOne({
        user: user._id,
        date: today,
      }),
    ]);

    const metrics = buildMetrics(cycles, logs);
    const recentLogs = await DailyLogModel.find({ user: user._id })
      .sort({ date: -1 })
      .limit(7);
    const activeCycleSummary = buildCycleSummary(activeCycle);
    const confidenceWithSignals = activeCycleSummary
      ? clampValue(
          (activeCycleSummary.prediction_confidence ?? 0.4) +
            getFertilitySignalBonus(logs),
          0.35,
          0.95,
        )
      : null;

    return res.status(200).json({
      success: true,
      data: {
        user: {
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
        active_cycle: activeCycleSummary
          ? {
              ...activeCycleSummary,
              prediction_confidence: confidenceWithSignals,
            }
          : null,
        today_log: todayLog,
        recent_cycles: cycles.map((cycle) => buildCycleSummary(cycle)),
        recent_logs: recentLogs,
        metrics,
        calendar_days: buildCalendarDays(cycles, logs, monthStart),
        tracking_options: {
          flow_levels: ALLOWED_FLOW_LEVELS,
          symptoms: [...VALID_SYMPTOMS],
          moods: [...VALID_MOODS],
          cervical_mucus: ALLOWED_MUCUS,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getCycleHistory = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const user = await resolveCurrentUser(req);
    const cycles = await cycleModel
      .find({ user: user._id })
      .sort({ start_date: -1 });
    const logs = await DailyLogModel.find({ user: user._id }).sort({
      date: -1,
    });

    return res.status(200).json({
      success: true,
      data: {
        cycles: cycles.map((cycle) => buildCycleSummary(cycle)),
        logs,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const upsertDailyLog = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const user = await resolveCurrentUser(req);
    const date = parseDateInput(req.body.date, startOfDay(new Date()));

    if (!date) {
      return res
        .status(400)
        .json({ success: false, message: "Please provide a valid date." });
    }

    const cycle =
      (await cycleModel
        .findOne({
          user: user._id,
          start_date: { $lte: date },
          $or: [{ end_date: { $gte: date } }, { is_active: true }],
        })
        .sort({ start_date: -1 })) ??
      (await cycleModel
        .findOne({ user: user._id, is_active: true })
        .sort({ start_date: -1 }));

    if (!cycle) {
      return res.status(400).json({
        success: false,
        message: "Create your first cycle before adding a daily log.",
      });
    }

    const flowLevel = req.body.flow_level;
    const cervicalMucus = req.body.cervical_mucus;
    const symptoms = Array.isArray(req.body.symptoms)
      ? req.body.symptoms.filter((value: string) =>
          VALID_SYMPTOMS.includes(value as never),
        )
      : [];
    const mood = Array.isArray(req.body.mood)
      ? req.body.mood.filter((value: string) =>
          VALID_MOODS.includes(value as never),
        )
      : [];

    const log = await DailyLogModel.findOneAndUpdate(
      {
        user: user._id,
        cycle: cycle._id,
        date,
      },
      {
        user: user._id,
        cycle: cycle._id,
        date,
        flow_level: ALLOWED_FLOW_LEVELS.includes(flowLevel)
          ? flowLevel
          : undefined,
        symptoms,
        mood,
        notes:
          typeof req.body.notes === "string"
            ? req.body.notes.trim()
            : undefined,
        temperature:
          req.body.temperature !== undefined && req.body.temperature !== ""
            ? Number(req.body.temperature)
            : undefined,
        cervical_mucus: ALLOWED_MUCUS.includes(cervicalMucus)
          ? cervicalMucus
          : undefined,
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      },
    );

    cycle.cycle_stage = getCurrentStage(cycle, date);
    cycle.fertile = isDateInFertileWindow(cycle, date);
    await cycle.save();

    return res.status(200).json({
      success: true,
      message: "Daily log saved.",
      data: log,
    });
  } catch (error) {
    next(error);
  }
};

export const getInsights = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const user = await resolveCurrentUser(req);
    const [cycles, logs] = await Promise.all([
      cycleModel.find({ user: user._id }).sort({ start_date: 1 }),
      DailyLogModel.find({ user: user._id }).sort({ date: 1 }),
    ]);
    const completedCycles = cycles.filter((cycle) => !cycle.is_active);
    const cycleTrend = completedCycles.map((cycle, index) => ({
      label: `Cycle ${index + 1}`,
      cycle_length: cycle.cycle_length,
      period_length: cycle.period_length,
      confidence: Number(
        ((cycle.prediction_confidence ?? 0.4) * 100).toFixed(0),
      ),
    }));
    const monthlyLogsMap = new Map<string, number>();

    logs.forEach((log) => {
      const key = format(log.date, "MMM yy");
      monthlyLogsMap.set(key, (monthlyLogsMap.get(key) ?? 0) + 1);
    });

    const symptomFrequency = buildMetrics(cycles, logs).top_symptoms;
    const moodFrequency = buildMetrics(cycles, logs).top_moods;
    const adherence = [...monthlyLogsMap.entries()].map(([month, value]) => ({
      month,
      logs: value,
    }));

    return res.status(200).json({
      success: true,
      data: {
        summary: buildMetrics(cycles, logs),
        cycle_trend: cycleTrend,
        symptom_frequency: symptomFrequency,
        mood_frequency: moodFrequency,
        adherence,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getDoctorReport = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const user = await resolveCurrentUser(req);
    const [activeCycle, cycles, logs] = await Promise.all([
      cycleModel
        .findOne({ user: user._id, is_active: true })
        .sort({ start_date: -1 }),
      cycleModel.find({ user: user._id }).sort({ start_date: -1 }).limit(6),
      DailyLogModel.find({ user: user._id }).sort({ date: -1 }).limit(30),
    ]);
    const metrics = buildMetrics(cycles, logs);

    return res.status(200).json({
      success: true,
      data: {
        generated_at: new Date(),
        patient: {
          username: user.username,
          email: user.email,
          timezone: user.timezone,
        },
        active_cycle: buildCycleSummary(activeCycle),
        recent_cycles: cycles.map((cycle) => buildCycleSummary(cycle)),
        recent_logs: logs,
        metrics,
      },
    });
  } catch (error) {
    next(error);
  }
};
