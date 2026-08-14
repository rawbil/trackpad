import Link from "next/link";
import { ArrowRight, CalendarHeart, HeartPulse, Sparkles } from "lucide-react";
import Navbar from "@/components/navbar";
import { Button } from "@/components/ui/button";

const featureCards = [
  {
    title: "Cycle Forecasting",
    description:
      "Capture your last period and usual cycle pattern to predict your next bleed, ovulation, and fertile window.",
  },
  {
    title: "Daily Body Signals",
    description:
      "Log flow, symptoms, mood, cervical mucus, and temperature so your record becomes more useful over time.",
  },
  {
    title: "Insightful History",
    description:
      "See cycle trends, symptom frequency, consistency, and clinician-friendly summaries in one place.",
  },
];

const phaseCards = [
  {
    name: "Period",
    copy: "Bleeding days, flow tracking, rest cues, and symptom journaling.",
  },
  {
    name: "Follicular",
    copy: "Energy rebuild and cycle recovery with calendar awareness.",
  },
  {
    name: "Ovulation",
    copy: "Predicted fertile window with stronger visual emphasis for planning.",
  },
  {
    name: "Luteal",
    copy: "Mood and symptom tracking to surface premenstrual patterns clearly.",
  },
];

export default function Home() {
  return (
    <div className="pb-20">
      <div className="app-shell pt-5">
        <Navbar />
      </div>

      <section className="app-shell mt-8 grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div className="space-y-8">
          <div className="space-y-4">
            <p className="section-kicker">Menstrual Health Workspace</p>
            <h1 className="headline-balance max-w-3xl text-5xl leading-none text-[#4f2437] sm:text-6xl">
              A calmer way to understand your cycle, daily symptoms, and what is
              likely coming next.
            </h1>
            <p className="max-w-2xl text-lg leading-8 text-[#734a59]">
              Trackpad brings cycle predictions, daily body signals, calendar
              views, and personal insights together so your data feels useful,
              organized, and easy to share.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button asChild className="rounded-full px-6 py-6 text-base">
              <Link href="/today">
                Open Tracker
                <ArrowRight />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="rounded-full border-[#d8a9b8] bg-white/60 px-6 py-6 text-base text-[#7a4758]"
            >
              <Link href="/about">Learn How It Works</Link>
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="soft-panel p-5">
              <CalendarHeart className="mb-4 text-[#c44f79]" />
              <p className="text-sm text-[#8a6070]">Smart cycle timeline</p>
              <p className="mt-2 text-2xl font-semibold text-[#4f2437]">
                Period + fertility
              </p>
            </div>
            <div className="soft-panel p-5">
              <HeartPulse className="mb-4 text-[#c44f79]" />
              <p className="text-sm text-[#8a6070]">Daily health check-ins</p>
              <p className="mt-2 text-2xl font-semibold text-[#4f2437]">
                Flow, mood, symptoms
              </p>
            </div>
            <div className="soft-panel p-5">
              <Sparkles className="mb-4 text-[#c44f79]" />
              <p className="text-sm text-[#8a6070]">Insight-friendly history</p>
              <p className="mt-2 text-2xl font-semibold text-[#4f2437]">
                Trends you can trust
              </p>
            </div>
          </div>
        </div>

        <div className="glass-panel overflow-hidden p-6 sm:p-8">
          <div className="rounded-[24px] bg-[linear-gradient(135deg,#ffe2d7_0%,#fff4ef_48%,#ffe6ef_100%)] p-6">
            <div className="flex items-center justify-between text-sm text-[#875668]">
              <span>Today’s pulse</span>
              <span>Prediction-aware tracking</span>
            </div>
            <div className="mt-10 grid gap-4">
              {phaseCards.map((phase, index) => (
                <div
                  key={phase.name}
                  className="soft-panel flex items-start justify-between gap-4 p-4"
                >
                  <div>
                    <p className="text-sm uppercase tracking-[0.18em] text-[#b16b82]">
                      Phase 0{index + 1}
                    </p>
                    <h2 className="mt-1 text-2xl text-[#4e2236]">{phase.name}</h2>
                    <p className="mt-2 text-sm leading-6 text-[#7b5865]">
                      {phase.copy}
                    </p>
                  </div>
                  <div className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#8d5d6e]">
                    Visible in app
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="app-shell mt-18 grid gap-6 lg:grid-cols-3">
        {featureCards.map((feature) => (
          <div key={feature.title} className="glass-panel p-7">
            <p className="section-kicker">Built In</p>
            <h2 className="mt-4 text-3xl text-[#4f2437]">{feature.title}</h2>
            <p className="mt-4 text-base leading-7 text-[#77515f]">
              {feature.description}
            </p>
          </div>
        ))}
      </section>
    </div>
  );
}
