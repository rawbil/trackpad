"use client";

import { useState } from "react";
import { Button } from "./ui/button";
import { UserProfile, ProfilePayload, CreateCyclePayload } from "@/lib/types";

interface CycleSetupFormProps {
  title: string;
  description: string;
  initialProfile: UserProfile;
  isSubmitting: boolean;
  onSubmit: (payload: {
    profile: ProfilePayload;
    cycle: CreateCyclePayload;
  }) => Promise<void>;
}

export default function CycleSetupForm({
  title,
  description,
  initialProfile,
  isSubmitting,
  onSubmit,
}: CycleSetupFormProps) {
  const [username, setUsername] = useState(initialProfile.username || "");
  const [timezone, setTimezone] = useState(initialProfile.timezone || "");
  const [averageCycleLength, setAverageCycleLength] = useState(
    String(initialProfile.average_cycle_length || 28),
  );
  const [averagePeriodLength, setAveragePeriodLength] = useState(
    String(initialProfile.average_period_length || 5),
  );
  const [cycleFrequency, setCycleFrequency] = useState(
    initialProfile.cycle_frequency || "regular",
  );
  const [tracksSymptoms, setTracksSymptoms] = useState(initialProfile.tracks_symptoms);
  const [tracksTemperature, setTracksTemperature] = useState(
    initialProfile.tracks_temperature,
  );
  const [tracksCervicalMucus, setTracksCervicalMucus] = useState(
    initialProfile.tracks_cervical_mucus,
  );
  const [startDate, setStartDate] = useState("");

  return (
    <section className="glass-panel p-7">
      <div className="max-w-3xl">
        <p className="section-kicker">Setup</p>
        <h2 className="mt-3 text-4xl text-[#4f2437]">{title}</h2>
        <p className="mt-3 text-base leading-7 text-[#7a5463]">{description}</p>
      </div>

      <form
        className="mt-8 grid gap-5 lg:grid-cols-2"
        onSubmit={async (event) => {
          event.preventDefault();

          await onSubmit({
            profile: {
              username,
              email: initialProfile.email,
              average_cycle_length: Number(averageCycleLength),
              average_period_length: Number(averagePeriodLength),
              cycle_frequency: cycleFrequency,
              tracks_symptoms: tracksSymptoms,
              tracks_temperature: tracksTemperature,
              tracks_cervical_mucus: tracksCervicalMucus,
              timezone,
            },
            cycle: {
              start_date: startDate,
              cycle_length: Number(averageCycleLength),
              period_length: Number(averagePeriodLength),
              cycle_frequency: cycleFrequency,
            },
          });
        }}
      >
        <label className="space-y-2">
          <span className="text-sm font-semibold text-[#6e4a58]">Display name</span>
          <input
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            className="w-full rounded-[18px] border border-[rgba(148,77,110,0.16)] bg-white px-4 py-3"
            placeholder="Your name"
            required
          />
        </label>

        <label className="space-y-2">
          <span className="text-sm font-semibold text-[#6e4a58]">Timezone</span>
          <input
            value={timezone}
            onChange={(event) => setTimezone(event.target.value)}
            className="w-full rounded-[18px] border border-[rgba(148,77,110,0.16)] bg-white px-4 py-3"
            placeholder="Africa/Nairobi"
          />
        </label>

        <label className="space-y-2">
          <span className="text-sm font-semibold text-[#6e4a58]">
            Average cycle length
          </span>
          <input
            type="number"
            min={15}
            max={90}
            value={averageCycleLength}
            onChange={(event) => setAverageCycleLength(event.target.value)}
            className="w-full rounded-[18px] border border-[rgba(148,77,110,0.16)] bg-white px-4 py-3"
            required
          />
        </label>

        <label className="space-y-2">
          <span className="text-sm font-semibold text-[#6e4a58]">
            Average period length
          </span>
          <input
            type="number"
            min={1}
            max={14}
            value={averagePeriodLength}
            onChange={(event) => setAveragePeriodLength(event.target.value)}
            className="w-full rounded-[18px] border border-[rgba(148,77,110,0.16)] bg-white px-4 py-3"
            required
          />
        </label>

        <label className="space-y-2">
          <span className="text-sm font-semibold text-[#6e4a58]">Cycle pattern</span>
          <select
            value={cycleFrequency}
            onChange={(event) =>
              setCycleFrequency(event.target.value as "regular" | "irregular")
            }
            className="w-full rounded-[18px] border border-[rgba(148,77,110,0.16)] bg-white px-4 py-3"
          >
            <option value="regular">Regular</option>
            <option value="irregular">Irregular</option>
          </select>
        </label>

        <label className="space-y-2">
          <span className="text-sm font-semibold text-[#6e4a58]">
            First day of latest period
          </span>
          <input
            type="date"
            value={startDate}
            onChange={(event) => setStartDate(event.target.value)}
            className="w-full rounded-[18px] border border-[rgba(148,77,110,0.16)] bg-white px-4 py-3"
            required
          />
        </label>

        <div className="rounded-[22px] bg-[rgba(255,240,234,0.75)] p-5 lg:col-span-2">
          <p className="font-semibold text-[#5b3142]">Tracking options</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <label className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm text-[#704857]">
              <input
                type="checkbox"
                checked={tracksSymptoms}
                onChange={(event) => setTracksSymptoms(event.target.checked)}
              />
              Symptoms
            </label>
            <label className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm text-[#704857]">
              <input
                type="checkbox"
                checked={tracksTemperature}
                onChange={(event) => setTracksTemperature(event.target.checked)}
              />
              Temperature
            </label>
            <label className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm text-[#704857]">
              <input
                type="checkbox"
                checked={tracksCervicalMucus}
                onChange={(event) => setTracksCervicalMucus(event.target.checked)}
              />
              Cervical mucus
            </label>
          </div>
        </div>

        <div className="lg:col-span-2">
          <Button
            type="submit"
            disabled={isSubmitting}
            className="rounded-full px-6 py-6 text-base"
          >
            {isSubmitting ? "Saving..." : "Save settings and cycle"}
          </Button>
        </div>
      </form>
    </section>
  );
}
