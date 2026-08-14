"use client";

import { useState } from "react";
import { Button } from "./ui/button";
import { DailyLog, DailyLogPayload, TrackingOptions } from "@/lib/types";

interface DailyLogFormProps {
  title: string;
  description: string;
  options?: TrackingOptions;
  initialValues?: DailyLog | null;
  showTemperature: boolean;
  showCervicalMucus: boolean;
  isSubmitting: boolean;
  onSubmit: (payload: DailyLogPayload) => Promise<void>;
}

export default function DailyLogForm({
  title,
  description,
  options,
  initialValues,
  showTemperature,
  showCervicalMucus,
  isSubmitting,
  onSubmit,
}: DailyLogFormProps) {
  const [date, setDate] = useState(
    initialValues?.date?.slice(0, 10) || new Date().toISOString().slice(0, 10),
  );
  const [flowLevel, setFlowLevel] = useState(initialValues?.flow_level || "none");
  const [notes, setNotes] = useState(initialValues?.notes || "");
  const [temperature, setTemperature] = useState(
    initialValues?.temperature?.toString() || "",
  );
  const [cervicalMucus, setCervicalMucus] = useState(
    initialValues?.cervical_mucus || "dry",
  );
  const [symptoms, setSymptoms] = useState<string[]>(initialValues?.symptoms || []);
  const [mood, setMood] = useState<string[]>(initialValues?.mood || []);

  const toggleMultiValue = (
    currentValues: string[],
    nextValue: string,
    setter: (values: string[]) => void,
  ) => {
    if (currentValues.includes(nextValue)) {
      setter(currentValues.filter((value) => value !== nextValue));
      return;
    }

    setter([...currentValues, nextValue]);
  };

  return (
    <section className="glass-panel p-7">
      <div>
        <p className="section-kicker">Daily Log</p>
        <h2 className="mt-3 text-4xl text-[#4f2437]">{title}</h2>
        <p className="mt-3 text-base leading-7 text-[#7a5463]">{description}</p>
      </div>

      <form
        className="mt-8 grid gap-5"
        onSubmit={async (event) => {
          event.preventDefault();
          await onSubmit({
            date,
            flow_level: flowLevel,
            symptoms,
            mood,
            notes,
            temperature: temperature ? Number(temperature) : undefined,
            cervical_mucus: showCervicalMucus ? cervicalMucus : undefined,
          });
        }}
      >
        <div className="grid gap-4 md:grid-cols-2">
          <label className="space-y-2">
            <span className="text-sm font-semibold text-[#6e4a58]">Date</span>
            <input
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              className="w-full rounded-[18px] border border-[rgba(148,77,110,0.16)] bg-white px-4 py-3"
            />
          </label>
          <label className="space-y-2">
            <span className="text-sm font-semibold text-[#6e4a58]">Flow level</span>
            <select
              value={flowLevel}
              onChange={(event) => setFlowLevel(event.target.value)}
              className="w-full rounded-[18px] border border-[rgba(148,77,110,0.16)] bg-white px-4 py-3"
            >
              {(options?.flow_levels || ["none"]).map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="rounded-[22px] bg-[rgba(255,240,234,0.75)] p-5">
          <p className="font-semibold text-[#5b3142]">Symptoms</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {(options?.symptoms || []).map((value) => (
              <button
                type="button"
                key={value}
                className={`rounded-full px-3 py-2 text-sm transition-colors ${
                  symptoms.includes(value)
                    ? "bg-[#c44f79] text-white"
                    : "bg-white text-[#6f4756]"
                }`}
                onClick={() => toggleMultiValue(symptoms, value, setSymptoms)}
              >
                {value.replaceAll("_", " ")}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-[22px] bg-[rgba(255,246,235,0.8)] p-5">
          <p className="font-semibold text-[#5b3142]">Mood</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {(options?.moods || []).map((value) => (
              <button
                type="button"
                key={value}
                className={`rounded-full px-3 py-2 text-sm transition-colors ${
                  mood.includes(value)
                    ? "bg-[#ee9f6c] text-white"
                    : "bg-white text-[#6f4756]"
                }`}
                onClick={() => toggleMultiValue(mood, value, setMood)}
              >
                {value}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {showTemperature ? (
            <label className="space-y-2">
              <span className="text-sm font-semibold text-[#6e4a58]">
                Temperature (°C)
              </span>
              <input
                type="number"
                step="0.1"
                min="35"
                max="42"
                value={temperature}
                onChange={(event) => setTemperature(event.target.value)}
                className="w-full rounded-[18px] border border-[rgba(148,77,110,0.16)] bg-white px-4 py-3"
              />
            </label>
          ) : null}

          {showCervicalMucus ? (
            <label className="space-y-2">
              <span className="text-sm font-semibold text-[#6e4a58]">
                Cervical mucus
              </span>
              <select
                value={cervicalMucus}
                onChange={(event) => setCervicalMucus(event.target.value)}
                className="w-full rounded-[18px] border border-[rgba(148,77,110,0.16)] bg-white px-4 py-3"
              >
                {(options?.cervical_mucus || ["dry"]).map((value) => (
                  <option key={value} value={value}>
                    {value.replaceAll("_", " ")}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
        </div>

        <label className="space-y-2">
          <span className="text-sm font-semibold text-[#6e4a58]">Notes</span>
          <textarea
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            className="min-h-30 w-full rounded-[18px] border border-[rgba(148,77,110,0.16)] bg-white px-4 py-3"
            placeholder="Anything you want to remember about today"
          />
        </label>

        <Button
          type="submit"
          disabled={isSubmitting}
          className="rounded-full px-6 py-6 text-base"
        >
          {isSubmitting ? "Saving..." : "Save daily log"}
        </Button>
      </form>
    </section>
  );
}
