"use client";

import { formatDateLabel } from "@/lib/cycle";
import { ReportData } from "@/lib/types";

interface ReportViewProps {
  data: ReportData | null;
  isLoading: boolean;
}

export default function ReportView({ data, isLoading }: ReportViewProps) {
  if (isLoading) {
    return <div className="glass-panel p-8 text-[#7a5664]">Loading report...</div>;
  }

  if (!data) {
    return (
      <div className="glass-panel p-8 text-[#7a5664]">
        No report data is available yet.
      </div>
    );
  }

  return (
    <section className="glass-panel p-8">
      <div className="grid gap-8 lg:grid-cols-[0.7fr_1.3fr]">
        <div className="space-y-5">
          <div className="soft-panel p-5">
            <p className="text-sm text-[#8b6473]">Patient</p>
            <p className="mt-2 text-2xl text-[#4f2437]">{data.patient.username}</p>
            <p className="mt-1 text-sm text-[#7b5664]">{data.patient.email}</p>
            <p className="mt-1 text-sm text-[#7b5664]">
              {data.patient.timezone || "Timezone not set"}
            </p>
          </div>

          <div className="soft-panel p-5">
            <p className="text-sm text-[#8b6473]">Summary</p>
            <div className="mt-3 grid gap-2 text-sm text-[#694755]">
              <p>Completed cycles: {data.metrics.completed_cycle_count}</p>
              <p>Average cycle: {data.metrics.average_cycle_length} days</p>
              <p>Average period: {data.metrics.average_period_length} days</p>
              <p>Tracked logs: {data.metrics.tracked_log_count}</p>
            </div>
          </div>
        </div>

        <div className="space-y-5">
          <div className="soft-panel p-6">
            <h2 className="text-3xl text-[#4f2437]">Active cycle overview</h2>
            {data.active_cycle ? (
              <div className="mt-4 grid gap-2 text-sm leading-7 text-[#6f4b58]">
                <p>Started: {formatDateLabel(data.active_cycle.start_date)}</p>
                <p>Phase: {data.active_cycle.cycle_stage}</p>
                <p>
                  Predicted next period:{" "}
                  {formatDateLabel(data.active_cycle.predicted_next_cycle_start)}
                </p>
                <p>
                  Predicted ovulation:{" "}
                  {formatDateLabel(data.active_cycle.predicted_ovulation_date)}
                </p>
              </div>
            ) : (
              <p className="mt-4 text-[#7b5664]">No active cycle currently recorded.</p>
            )}
          </div>

          <div className="soft-panel p-6">
            <h2 className="text-3xl text-[#4f2437]">Recent cycles</h2>
            <div className="mt-4 grid gap-3">
              {data.recent_cycles.map((cycle) => (
                <div
                  key={cycle.id}
                  className="rounded-[18px] border border-[rgba(148,77,110,0.12)] bg-white/70 p-4 text-sm text-[#6f4b58]"
                >
                  <p className="font-semibold text-[#4f2437]">
                    {formatDateLabel(cycle.start_date)}
                  </p>
                  <p>Cycle length: {cycle.cycle_length} days</p>
                  <p>Period length: {cycle.period_length} days</p>
                  <p>Confidence: {Math.round((cycle.prediction_confidence ?? 0.4) * 100)}%</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
