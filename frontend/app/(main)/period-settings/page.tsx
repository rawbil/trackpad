"use client";

import { useAuth } from "@clerk/nextjs";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import CycleSetupForm from "@/components/cycle-setup-form";
import { apiRequest } from "@/lib/api";
import { DashboardResponse, ProfilePayload, CreateCyclePayload } from "@/lib/types";

export default function PeriodSettingsPage() {
  const { getToken } = useAuth();
  const queryClient = useQueryClient();

  const dashboardQuery = useQuery({
    queryKey: ["dashboard", "settings"],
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

  const saveMutation = useMutation({
    mutationFn: async (payload: {
      profile: ProfilePayload;
      cycle: CreateCyclePayload;
    }) => {
      const token = await getToken();

      if (!token) {
        throw new Error("Missing authentication token.");
      }

      await apiRequest("/user/profile", {
        method: "PUT",
        token,
        body: { ...payload.profile, onboarding_completed: true },
      });

      return apiRequest("/cycle", {
        method: "POST",
        token,
        body: payload.cycle,
      });
    },
    onSuccess: async () => {
      toast.success("Settings and cycle preferences saved.");
      await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      await queryClient.invalidateQueries({ queryKey: ["insights"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  return (
    <div className="grid gap-6">
      <section className="glass-panel p-8">
        <p className="section-kicker">Settings</p>
        <h1 className="mt-4 text-5xl leading-none text-[#4f2437]">
          Update tracking preferences
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-8 text-[#7a5362]">
          Adjust your expected cycle pattern, tracking options, and the start date
          for the next cycle whenever new information comes in.
        </p>
      </section>

      {dashboardQuery.data ? (
        <CycleSetupForm
          title="Profile and cycle details"
          description="Saving a new start date will also create the latest cycle and close any previous active one."
          initialProfile={dashboardQuery.data.user}
          isSubmitting={saveMutation.isPending}
          onSubmit={async (payload) => {
            await saveMutation.mutateAsync(payload);
          }}
        />
      ) : null}
    </div>
  );
}
