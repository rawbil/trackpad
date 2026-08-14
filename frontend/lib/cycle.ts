import {
  endOfMonth,
  format,
  startOfMonth,
} from "date-fns";
import { CalendarDay, CycleSummary } from "./types";

export function formatDateLabel(value?: string) {
  if (!value) {
    return "Not available";
  }

  return format(new Date(value), "MMM d, yyyy");
}

export function formatStageLabel(stage: CycleSummary["cycle_stage"]) {
  return stage.charAt(0).toUpperCase() + stage.slice(1);
}

export function getRelativeCountdown(daysUntilNextPeriod: number | null) {
  if (daysUntilNextPeriod === null || Number.isNaN(daysUntilNextPeriod)) {
    return "Unknown";
  }

  if (daysUntilNextPeriod < 0) {
    return "Late";
  }

  if (daysUntilNextPeriod === 0) {
    return "Today";
  }

  return `${daysUntilNextPeriod} day${daysUntilNextPeriod === 1 ? "" : "s"}`;
}

export function getCycleDayProgress(cycle: CycleSummary) {
  const total = Math.max(cycle.cycle_length || 28, 1);
  const current = Math.min(Math.max(cycle.day_of_cycle, 1), total);
  return Math.round((current / total) * 100);
}

export function buildCalendarGrid(days: CalendarDay[]) {
  if (!days.length) {
    return [];
  }

  const monthStart = startOfMonth(new Date(days[0].date));
  const monthEnd = endOfMonth(monthStart);
  const leadingBlanks = monthStart.getDay();
  const trailingBlanks = 6 - monthEnd.getDay();
  const blanksBefore = Array.from({ length: leadingBlanks }, () => ({
    date: "",
    status: null,
    fertile_window: false,
    fertile_window_position: null,
    log: null,
  }));
  const blanksAfter = Array.from({ length: trailingBlanks }, () => ({
    date: "",
    status: null,
    fertile_window: false,
    fertile_window_position: null,
    log: null,
  }));

  return [...blanksBefore, ...days, ...blanksAfter];
}

export function buildMiniTimeline(cycle: CycleSummary) {
  return [
    { label: "Start", date: formatDateLabel(cycle.start_date) },
    {
      label: "Fertile",
      date: `${formatDateLabel(cycle.predicted_fertile_window_start)} to ${formatDateLabel(
        cycle.predicted_fertile_window_end,
      )}`,
    },
    { label: "Ovulation", date: formatDateLabel(cycle.predicted_ovulation_date) },
    { label: "Next period", date: formatDateLabel(cycle.predicted_next_cycle_start) },
  ];
}
