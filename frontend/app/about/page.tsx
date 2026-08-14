import Navbar from "@/components/navbar";

export default function About() {
  return (
    <div className="pb-16">
      <div className="app-shell pt-5">
        <Navbar />
      </div>

      <section className="app-shell mt-8 grid gap-8 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="glass-panel p-8">
          <p className="section-kicker">About Trackpad</p>
          <h1 className="mt-4 text-5xl leading-none text-[#4f2437]">
            Menstrual health data that stays practical.
          </h1>
          <p className="mt-6 text-lg leading-8 text-[#7a5362]">
            This app is designed around a simple cycle workflow: set your last
            period, track daily signals, let new cycles close out old ones, and
            use that history to improve future predictions.
          </p>
        </div>

        <div className="space-y-5">
          <div className="soft-panel p-6">
            <h2 className="text-3xl text-[#52283a]">What the app tracks</h2>
            <p className="mt-4 leading-7 text-[#7b5664]">
              Cycle start dates, period length, likely ovulation, fertile window,
              flow level, mood, symptoms, cervical mucus, temperature, and trend
              summaries over time.
            </p>
          </div>
          <div className="soft-panel p-6">
            <h2 className="text-3xl text-[#52283a]">How predictions improve</h2>
            <p className="mt-4 leading-7 text-[#7b5664]">
              The backend starts with a manual assumption, then shifts toward a
              weighted average once there is completed cycle history. Stability
              and recent fertility signals can raise confidence.
            </p>
          </div>
          <div className="soft-panel p-6">
            <h2 className="text-3xl text-[#52283a]">Important note</h2>
            <p className="mt-4 leading-7 text-[#7b5664]">
              Trackpad is for awareness and record keeping. It is not a medical
              diagnosis or a substitute for clinical advice.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
