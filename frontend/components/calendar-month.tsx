"use client";

import { CalendarDay } from "@/lib/types";
import { buildCalendarGrid } from "@/lib/cycle";
import { differenceInCalendarDays } from "date-fns";

interface CalendarMonthProps {
  monthLabel: string;
  days: CalendarDay[];
  isLoading: boolean;
}

const phaseStyles: Record<
  NonNullable<CalendarDay["status"]>,
  {
    cell: string;
    badge: string;
    label: string;
  }
> = {
  period: {
    cell: "border-[#f3bfd0] bg-[#fff1f5]",
    badge: "bg-[#f9d7e2] text-[#b64f74]",
    label: "Period",
  },
  follicular: {
    cell: "border-[#bfe1d0] bg-[#eefaf4]",
    badge: "bg-[#d8f1e4] text-[#3f8066]",
    label: "Follicular",
  },
  ovulation: {
    cell: "border-[#f1d2ad] bg-[#fff5e8]",
    badge: "bg-[#ffe3bd] text-[#ba6b3e]",
    label: "Ovulation",
  },
  luteal: {
    cell: "border-[#c9d6eb] bg-[#f4f8ff]",
    badge: "bg-[#dfe8f8] text-[#4f6b9a]",
    label: "Luteal",
  },
  "predicted-period": {
    cell: "border-[#d8c7f3] bg-[#f6f1ff]",
    badge: "bg-[#e8dcff] text-[#7b59b5]",
    label: "Next period",
  },
};

export default function CalendarMonth({
  monthLabel,
  days,
  isLoading,
}: CalendarMonthProps) {
  const calendarCells = buildCalendarGrid(days);
  const today = new Date();

  return (
    <section className="glass-panel p-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="section-kicker">Month view</p>
          <h2 className="mt-3 text-4xl text-[#4f2437]">{monthLabel}</h2>
        </div>

        <div className="flex flex-wrap gap-2 text-xs font-semibold">
          {Object.entries(phaseStyles).map(([status, style]) => (
            <span
              key={status}
              className={`rounded-full px-3 py-2 ${style.badge}`}
            >
              {style.label}
            </span>
          ))}

          <span className="rounded-full px-3 py-2 bg-green-200 text-green-800">
            Fertile Window (±5)
          </span>

          <span className="rounded-full px-3 py-2 bg-blue-200 text-blue-800">
            Today
          </span>
        </div>
      </div>

      {isLoading ? (
        <p className="mt-8 text-[#7a5664]">Loading month data...</p>
      ) : (
        <div className="mt-8 grid gap-3">
          {/* Week header */}
          <div className="grid grid-cols-7 gap-2 text-center text-xs font-semibold uppercase tracking-[0.18em] text-[#a06b7d]">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
              <div key={day}>{day}</div>
            ))}
          </div>

          {/* Calendar grid */}
          <div className="grid grid-cols-7 gap-2">
            {calendarCells.map((cell, index) => {
              if (!cell.date) {
                return (
                  <div
                    key={`empty-${index}`}
                    className="min-h-28 rounded-[20px] border-transparent bg-transparent"
                  />
                );
              }

              const cellDate = new Date(cell.date);
              const isToday =
                differenceInCalendarDays(cellDate, today) === 0;

              const isOvulation = cell.status === "ovulation";

              // fertile must NOT override ovulation
              const isFertile = cell.fertile_window && !isOvulation;

              const statusStyle = cell.status
                ? phaseStyles[cell.status]
                : null;

              return (
                <div
                  key={cell.date}
                  className={`min-h-28 rounded-[20px] border p-3 transition-all
                    ${
                      isFertile
                        ? "bg-green-50"
                        : ""
                    }
                    ${
                      isOvulation
                        ? "bg-orange-50 ring-2 ring-orange-400"
                        : ""
                    }
                    ${
                      isToday
                        ? "ring-2 ring-blue-400 shadow-md scale-[1.02]"
                        : ""
                    }
                    ${
                      statusStyle && !isOvulation
                        ? statusStyle.cell
                        : "border-[rgba(148,77,110,0.12)] bg-white/70"
                    }
                  `}
                >
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <span className="text-sm font-semibold text-[#4f2437]">
                      {cellDate.getDate()}
                    </span>

                    {/* TODAY */}
                    {isToday && (
                      <span className="rounded-full px-2 py-1 text-[10px] font-semibold bg-blue-200 text-blue-800">
                        Today
                      </span>
                    )}

                    {/* OVULATION (PRIORITY) */}
                    {isOvulation && (
                      <span className="rounded-full px-2 py-1 text-[10px] font-semibold bg-orange-200 text-orange-800">
                        Ovulation
                      </span>
                    )}

                    {/* PERIOD */}
                    {cell.status === "period" && (
                      <span className="rounded-full px-2 py-1 text-[10px] font-semibold bg-[#f9d7e2] text-[#b64f74]">
                        Period
                      </span>
                    )}

                    {/* OTHER PHASES */}
                    {cell.status &&
                      cell.status !== "period" &&
                      !isOvulation &&
                      statusStyle && (
                        <span
                          className={`rounded-full px-2 py-1 text-[10px] font-semibold ${statusStyle.badge}`}
                        >
                          {statusStyle.label}
                        </span>
                      )}

                    {/* FERTILE */}
                    {isFertile && (
                      <span className="rounded-full px-2 py-1 text-[10px] font-semibold bg-green-200 text-green-800">
                        Fertile
                      </span>
                    )}
                  </div>

                  {cell.log ? (
                    <div className="mt-4 space-y-2 text-xs text-[#7d5967]">
                      <p>Flow: {cell.log.flow_level || "none"}</p>
                      <p>
                        Symptoms:{" "}
                        {cell.log.symptoms.length
                          ? cell.log.symptoms.slice(0, 2).join(", ")
                          : "none"}
                      </p>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}