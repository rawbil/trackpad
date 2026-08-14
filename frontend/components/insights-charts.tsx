"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent } from "./ui/card";
import { InsightsData } from "@/lib/types";

interface InsightsChartsProps {
  data: InsightsData | null;
  isLoading: boolean;
}

export default function InsightsCharts({
  data,
  isLoading,
}: InsightsChartsProps) {
  if (isLoading) {
    return (
      <div className="glass-panel p-8 text-[#7a5664]">Loading insight charts...</div>
    );
  }

  if (!data) {
    return (
      <div className="glass-panel p-8 text-[#7a5664]">
        No insight data is available yet.
      </div>
    );
  }

  return (
    <div className="grid gap-6">
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card className="border-0 bg-transparent shadow-none">
          <CardContent className="soft-panel p-5">
            <p className="text-sm text-[#8c6674]">Completed cycles</p>
            <p className="mt-2 text-4xl text-[#4f2437]">
              {data.summary.completed_cycle_count}
            </p>
          </CardContent>
        </Card>
        <Card className="border-0 bg-transparent shadow-none">
          <CardContent className="soft-panel p-5">
            <p className="text-sm text-[#8c6674]">Average cycle</p>
            <p className="mt-2 text-4xl text-[#4f2437]">
              {data.summary.average_cycle_length}d
            </p>
          </CardContent>
        </Card>
        <Card className="border-0 bg-transparent shadow-none">
          <CardContent className="soft-panel p-5">
            <p className="text-sm text-[#8c6674]">Average period</p>
            <p className="mt-2 text-4xl text-[#4f2437]">
              {data.summary.average_period_length}d
            </p>
          </CardContent>
        </Card>
        <Card className="border-0 bg-transparent shadow-none">
          <CardContent className="soft-panel p-5">
            <p className="text-sm text-[#8c6674]">Tracked logs</p>
            <p className="mt-2 text-4xl text-[#4f2437]">
              {data.summary.tracked_log_count}
            </p>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <div className="glass-panel p-7">
          <h2 className="text-3xl text-[#4f2437]">Cycle length trend</h2>
          <div className="mt-6 h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.cycle_trend}>
                <CartesianGrid stroke="#ecd6df" strokeDasharray="4 4" />
                <XAxis dataKey="label" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="cycle_length"
                  stroke="#c44f79"
                  strokeWidth={3}
                  name="Cycle length"
                />
                <Line
                  type="monotone"
                  dataKey="period_length"
                  stroke="#f0a46f"
                  strokeWidth={3}
                  name="Period length"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel p-7">
          <h2 className="text-3xl text-[#4f2437]">Monthly logging adherence</h2>
          <div className="mt-6 h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.adherence}>
                <CartesianGrid stroke="#ecd6df" strokeDasharray="4 4" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="logs" fill="#7d59b8" radius={[10, 10, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <div className="glass-panel p-7">
          <h2 className="text-3xl text-[#4f2437]">Most common symptoms</h2>
          <div className="mt-6 h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.symptom_frequency} layout="vertical">
                <CartesianGrid stroke="#ecd6df" strokeDasharray="4 4" />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={120} />
                <Tooltip />
                <Bar dataKey="value" fill="#c44f79" radius={[0, 10, 10, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel p-7">
          <h2 className="text-3xl text-[#4f2437]">Mood distribution</h2>
          <div className="mt-6 h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.mood_frequency}>
                <CartesianGrid stroke="#ecd6df" strokeDasharray="4 4" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#f0a46f" radius={[10, 10, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>
    </div>
  );
}
