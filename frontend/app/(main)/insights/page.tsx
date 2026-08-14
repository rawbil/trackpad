"use client";

import { useAuth } from "@clerk/nextjs";
import { useQuery } from "@tanstack/react-query";
import InsightsCharts from "@/components/insights-charts";
import { apiRequest } from "@/lib/api";
import { InsightsResponse } from "@/lib/types";

export default function InsightsPage() {
  const { getToken } = useAuth();

  const insightsQuery = useQuery({
    queryKey: ["insights"],
    queryFn: async () => {
      const token = await getToken();

      if (!token) {
        throw new Error("Missing authentication token.");
      }

      const response = await apiRequest<InsightsResponse>("/cycle/insights", {
        token,
      });
      return response.data;
    },
  });

  return (
    <div className="grid gap-6">
      <section className="glass-panel p-8">
        <p className="section-kicker">Insights</p>
        <h1 className="mt-4 text-5xl leading-none text-[#4f2437]">
          Trends across your cycle history
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-8 text-[#7a5362]">
          Review how cycle length, symptom frequency, mood patterns, and logging
          consistency have evolved over time.
        </p>
      </section>

      <InsightsCharts data={insightsQuery.data ?? null} isLoading={insightsQuery.isLoading} />
    </div>
  );
}
