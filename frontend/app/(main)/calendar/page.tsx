"use client";

import { useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { useQuery } from "@tanstack/react-query";
import { addMonths, format, subMonths } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import CalendarMonth from "@/components/calendar-month";
import { apiRequest } from "@/lib/api";
import { DashboardResponse } from "@/lib/types";

export default function CalendarPage() {
  const { getToken } = useAuth();
  const [monthDate, setMonthDate] = useState(new Date());
  const monthKey = format(monthDate, "yyyy-MM");

  const dashboardQuery = useQuery({
    queryKey: ["dashboard", monthKey],
    queryFn: async () => {
      const token = await getToken();

      if (!token) {
        throw new Error("Missing authentication token.");
      }

      const response = await apiRequest<DashboardResponse>(
        `/cycle/dashboard?month=${monthKey}`,
        { token },
      );
      return response.data;
    },
  });

  return (
    <div className="grid gap-6">
      <section className="glass-panel p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="section-kicker">Calendar</p>
            <h1 className="mt-4 text-5xl leading-none text-[#4f2437]">
              Monthly cycle map
            </h1>
            <p className="mt-4 max-w-2xl text-lg leading-8 text-[#7a5362]">
              Review period, follicular, ovulation, and luteal days month by
              month, with the next predicted period start highlighted separately.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              className="rounded-full border-[#dab0bf] bg-white/60"
              onClick={() => setMonthDate((current) => subMonths(current, 1))}
            >
              <ChevronLeft />
              Previous
            </Button>
            <Button
              variant="outline"
              className="rounded-full border-[#dab0bf] bg-white/60"
              onClick={() => setMonthDate((current) => addMonths(current, 1))}
            >
              Next
              <ChevronRight />
            </Button>
          </div>
        </div>
      </section>

      <CalendarMonth
        monthLabel={format(monthDate, "MMMM yyyy")}
        days={dashboardQuery.data?.calendar_days ?? []}
        isLoading={dashboardQuery.isLoading}
      />
    </div>
  );
}
