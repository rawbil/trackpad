"use client";

import { useMemo, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  CalendarDays,
  CircleGauge,
  Flower2,
  HeartPulse,
  LoaderCircle,
  MoonStar,
  Sparkles,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import CycleSetupForm from "@/components/cycle-setup-form";
import DailyLogForm from "@/components/daily-log-form";
import { apiRequest } from "@/lib/api";
import {
  DashboardResponse,
  ProfilePayload,
  CreateCyclePayload,
  DailyLogPayload,
} from "@/lib/types";
import {
  formatDateLabel,
  formatStageLabel,
  getCycleDayProgress,
  getRelativeCountdown,
} from "@/lib/cycle";

const saveDashboardMutation = async (
  token: string,
  profile: ProfilePayload,
  cycle: CreateCyclePayload,
) => {
  await apiRequest("/user/profile", {
    method: "PUT",
    token,
    body: { ...profile, onboarding_completed: true },
  });

  return apiRequest("/cycle", {
    method: "POST",
    token,
    body: cycle,
  });
};

export default function TodayPage() {
  const { getToken } = useAuth();
  const queryClient = useQueryClient();
  const [isBootstrapping, setIsBootstrapping] = useState(false);

  const dashboardQuery = useQuery({
    queryKey: ["dashboard", "current-month"],
    queryFn: async () => {
      const token = await getToken();

      if (!token) {
        throw new Error("Missing authentication token.");
      }

      const response = await apiRequest<DashboardResponse>("/cycle/dashboard", {
        token,
      });
      return response.data;
    },
  });

  const setupMutation = useMutation({
    mutationFn: async (payload: {
      profile: ProfilePayload;
      cycle: CreateCyclePayload;
    }) => {
      const token = await getToken();

      if (!token) {
        throw new Error("Missing authentication token.");
      }

      return saveDashboardMutation(token, payload.profile, payload.cycle);
    },
    onSuccess: async () => {
      toast.success("Your tracker is ready.");
      setIsBootstrapping(false);
      await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const logMutation = useMutation({
    mutationFn: async (payload: DailyLogPayload) => {
      const token = await getToken();

      if (!token) {
        throw new Error("Missing authentication token.");
      }

      return apiRequest("/cycle/logs", {
        method: "PUT",
        token,
        body: payload,
      });
    },
    onSuccess: async () => {
      toast.success("Daily log saved.");
      await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      await queryClient.invalidateQueries({ queryKey: ["insights"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const activeCycle = dashboardQuery.data?.active_cycle ?? null;
  const metrics = dashboardQuery.data?.metrics;
  const todayLog = dashboardQuery.data?.today_log ?? null;
  const trackingOptions = dashboardQuery.data?.tracking_options;
  const shouldShowSetup =
    !dashboardQuery.data?.user.onboarding_completed || !activeCycle;
  const progress = activeCycle ? getCycleDayProgress(activeCycle) : 0;

  const metricCards = useMemo(
    () =>
      activeCycle
        ? [
            {
              label: "Current phase",
              value: formatStageLabel(activeCycle.cycle_stage),
              icon: Flower2,
              accent: "bg-[#ffe8ee] text-[#bf5478]",
            },
            {
              label: "Cycle day",
              value: `Day ${activeCycle.day_of_cycle}`,
              icon: CircleGauge,
              accent: "bg-[#fff0de] text-[#bc6e46]",
            },
            {
              label: "Next period",
              value: getRelativeCountdown(activeCycle.days_until_next_period),
              icon: CalendarDays,
              accent: "bg-[#e9f3ef] text-[#3e8067]",
            },
            {
              label: "Prediction confidence",
              value: `${Math.round((activeCycle.prediction_confidence ?? 0.4) * 100)}%`,
              icon: Sparkles,
              accent: "bg-[#f4eaff] text-[#7351b8]",
            },
          ]
        : [],
    [activeCycle],
  );

  if (dashboardQuery.isLoading) {
    return (
      <div className="glass-panel flex min-h-[60vh] items-center justify-center p-8">
        <div className="flex items-center gap-3 text-[#7a4d5d]">
          <LoaderCircle className="animate-spin" />
          <span>Loading your tracker...</span>
        </div>
      </div>
    );
  }

  if (dashboardQuery.error || !dashboardQuery.data) {
    return (
      <div className="glass-panel p-8">
        <h1 className="text-4xl text-[#4f2437]">Unable to load your tracker</h1>
        <p className="mt-4 max-w-xl leading-7 text-[#7a5463]">
          {dashboardQuery.error instanceof Error
            ? dashboardQuery.error.message
            : "Something went wrong while contacting the backend."}
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-6">
      <section className="glass-panel overflow-hidden p-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_0.8fr]">
          <div>
            <p className="section-kicker">Today</p>
            <h1 className="mt-4 text-5xl leading-none text-[#4f2437]">
              {shouldShowSetup
                ? "Start your menstrual health tracker."
                : `${dashboardQuery.data.user.username}'s cycle dashboard`}
            </h1>
            <p className="mt-4 max-w-2xl text-lg leading-8 text-[#7a5362]">
              {shouldShowSetup
                ? "Save your most recent period details and preferences to unlock predictions, calendar highlights, and daily logging."
                : "Your current phase, daily check-in, recent predictions, and health signals all stay together here."}
            </p>
          </div>

          <div className="soft-panel flex flex-col justify-between p-6">
            <div>
              <p className="text-sm uppercase tracking-[0.18em] text-[#af7084]">
                Tracking profile
              </p>
              <div className="mt-4 grid gap-3 text-sm text-[#6e4a58]">
                <p>Average cycle length: {dashboardQuery.data.user.average_cycle_length} days</p>
                <p>Average period length: {dashboardQuery.data.user.average_period_length} days</p>
                <p>Cycle pattern: {dashboardQuery.data.user.cycle_frequency}</p>
                <p>Timezone: {dashboardQuery.data.user.timezone || "Not set"}</p>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap gap-2 text-xs">
              <span className="rounded-full bg-[#ffe7ef] px-3 py-1 text-[#bb557a]">
                Symptoms {dashboardQuery.data.user.tracks_symptoms ? "on" : "off"}
              </span>
              <span className="rounded-full bg-[#eef6f3] px-3 py-1 text-[#457866]">
                Temperature {dashboardQuery.data.user.tracks_temperature ? "on" : "off"}
              </span>
              <span className="rounded-full bg-[#fff1e3] px-3 py-1 text-[#ad6a40]">
                Cervical mucus {dashboardQuery.data.user.tracks_cervical_mucus ? "on" : "off"}
              </span>
            </div>
          </div>
        </div>
      </section>

      {shouldShowSetup ? (
        <CycleSetupForm
          title="Complete your setup"
          description="We use this information to create your active cycle and make your first set of predictions."
          initialProfile={dashboardQuery.data.user}
          isSubmitting={setupMutation.isPending || isBootstrapping}
          onSubmit={async (payload) => {
            setIsBootstrapping(true);
            await setupMutation.mutateAsync(payload);
          }}
        />
      ) : null}

      {activeCycle ? (
        <>
          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {metricCards.map((card) => (
              <Card key={card.label} className="border-0 bg-transparent shadow-none">
                <CardContent className="soft-panel p-5">
                  <div className={`mb-4 inline-flex rounded-2xl p-3 ${card.accent}`}>
                    <card.icon className="size-5" />
                  </div>
                  <p className="text-sm text-[#8b6473]">{card.label}</p>
                  <p className="mt-2 text-3xl font-semibold text-[#4f2437]">
                    {card.value}
                  </p>
                </CardContent>
              </Card>
            ))}
          </section>

          <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
            <div className="glass-panel p-7">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="section-kicker">Cycle Snapshot</p>
                  <h2 className="mt-3 text-4xl text-[#4f2437]">
                    {formatStageLabel(activeCycle.cycle_stage)}
                  </h2>
                </div>
                <div className="rounded-full bg-[#fff0f4] px-4 py-2 text-sm font-semibold text-[#bf5a7e]">
                  {activeCycle.cycle_stage === "ovulation"
                    ? "Ovulation day"
                    : `${formatStageLabel(activeCycle.cycle_stage)} phase`}
                </div>
              </div>

              <div className="mt-6 rounded-[22px] bg-[linear-gradient(135deg,#fff3ef_0%,#fffaf8_100%)] p-5">
                <div className="flex items-center justify-between text-sm text-[#89606d]">
                  <span>Cycle progress</span>
                  <span>{progress}%</span>
                </div>
                <div className="mt-3 h-3 overflow-hidden rounded-full bg-white">
                  <div
                    className="h-full rounded-full bg-[linear-gradient(90deg,#c44f79_0%,#f4a975_100%)] transition-all"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-[18px] bg-white p-4">
                    <p className="text-sm text-[#8a6170]">Predicted ovulation</p>
                    <p className="mt-2 text-xl text-[#4f2437]">
                      {formatDateLabel(activeCycle.predicted_ovulation_date)}
                    </p>
                  </div>
                  <div className="rounded-[18px] bg-white p-4">
                    <p className="text-sm text-[#8a6170]">Fertile window</p>
                    <p className="mt-2 text-xl text-[#4f2437]">
                      {formatDateLabel(activeCycle.predicted_fertile_window_start)} to{" "}
                      {formatDateLabel(activeCycle.predicted_fertile_window_end)}
                    </p>
                  </div>
                  <div className="rounded-[18px] bg-white p-4">
                    <p className="text-sm text-[#8a6170]">Cycle started</p>
                    <p className="mt-2 text-xl text-[#4f2437]">
                      {formatDateLabel(activeCycle.start_date)}
                    </p>
                  </div>
                  <div className="rounded-[18px] bg-white p-4">
                    <p className="text-sm text-[#8a6170]">Next expected period</p>
                    <p className="mt-2 text-xl text-[#4f2437]">
                      {formatDateLabel(activeCycle.predicted_next_cycle_start)}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <DailyLogForm
              title="Daily check-in"
              description="Capture how today feels so your timeline, symptom history, and confidence stay current."
              options={trackingOptions}
              initialValues={todayLog}
              showTemperature={dashboardQuery.data.user.tracks_temperature}
              showCervicalMucus={dashboardQuery.data.user.tracks_cervical_mucus}
              isSubmitting={logMutation.isPending}
              onSubmit={async (payload) => {
                await logMutation.mutateAsync(payload);
              }}
            />
          </section>

          <section className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
            <div className="glass-panel p-7">
              <div className="flex items-center gap-3">
                <MoonStar className="text-[#bf5b7e]" />
                <h2 className="text-3xl text-[#4f2437]">Recent logs</h2>
              </div>

              <div className="mt-6 grid gap-3">
                {dashboardQuery.data.recent_logs.length ? (
                  dashboardQuery.data.recent_logs.map((log) => (
                    <div key={log._id} className="soft-panel p-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="font-semibold text-[#4f2437]">
                          {formatDateLabel(log.date)}
                        </p>
                        <span className="rounded-full bg-[#fff1e7] px-3 py-1 text-xs font-semibold text-[#b46b40]">
                          Flow: {log.flow_level || "none"}
                        </span>
                      </div>
                      <p className="mt-3 text-sm leading-6 text-[#7a5664]">
                        Symptoms: {log.symptoms.length ? log.symptoms.join(", ") : "None"}
                      </p>
                      <p className="mt-2 text-sm leading-6 text-[#7a5664]">
                        Mood: {log.mood.length ? log.mood.join(", ") : "Not logged"}
                      </p>
                      {log.notes ? (
                        <p className="mt-2 text-sm leading-6 text-[#7a5664]">
                          Notes: {log.notes}
                        </p>
                      ) : null}
                    </div>
                  ))
                ) : (
                  <p className="rounded-[20px] bg-white/60 p-5 text-[#7a5664]">
                    No daily logs yet. Your check-ins will appear here.
                  </p>
                )}
              </div>
            </div>

            <div className="glass-panel p-7">
              <div className="flex items-center gap-3">
                <HeartPulse className="text-[#bf5b7e]" />
                <h2 className="text-3xl text-[#4f2437]">History highlights</h2>
              </div>
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <div className="soft-panel p-5">
                  <p className="text-sm text-[#8c6674]">Completed cycles</p>
                  <p className="mt-2 text-4xl text-[#4f2437]">
                    {metrics?.completed_cycle_count ?? 0}
                  </p>
                </div>
                <div className="soft-panel p-5">
                  <p className="text-sm text-[#8c6674]">Cycle variance</p>
                  <p className="mt-2 text-4xl text-[#4f2437]">
                    {metrics?.cycle_variance ?? 0}d
                  </p>
                </div>
                <div className="soft-panel p-5">
                  <p className="text-sm text-[#8c6674]">Average cycle length</p>
                  <p className="mt-2 text-4xl text-[#4f2437]">
                    {metrics?.average_cycle_length ?? 28}d
                  </p>
                </div>
                <div className="soft-panel p-5">
                  <p className="text-sm text-[#8c6674]">Average period length</p>
                  <p className="mt-2 text-4xl text-[#4f2437]">
                    {metrics?.average_period_length ?? 5}d
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-2">
                {(metrics?.top_symptoms ?? []).map((item) => (
                  <span
                    key={item.name}
                    className="rounded-full bg-[#ffe7ef] px-3 py-2 text-sm text-[#b55377]"
                  >
                    {item.name} ({item.value})
                  </span>
                ))}
              </div>
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
}
