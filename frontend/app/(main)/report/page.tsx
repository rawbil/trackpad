"use client";

import { useAuth } from "@clerk/nextjs";
import { useQuery } from "@tanstack/react-query";
import { FileDown, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import ReportView from "@/components/report-view";
import { apiRequest } from "@/lib/api";
import { ReportResponse } from "@/lib/types";

export default function ReportPage() {
  const { getToken } = useAuth();

  const reportQuery = useQuery({
    queryKey: ["report"],
    queryFn: async () => {
      const token = await getToken();

      if (!token) {
        throw new Error("Missing authentication token.");
      }

      const response = await apiRequest<ReportResponse>("/cycle/report", {
        token,
      });
      return response.data;
    },
  });

  return (
    <div className="grid gap-6">
      <section className="glass-panel p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="section-kicker">Doctor Report</p>
            <h1 className="mt-4 text-5xl leading-none text-[#4f2437]">
              A clinician-friendly cycle summary
            </h1>
            <p className="mt-4 max-w-2xl text-lg leading-8 text-[#7a5362]">
              Use this view for consultations, self-review, or printed record
              keeping.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              className="rounded-full border-[#dab0bf] bg-white/60"
              onClick={() => window.print()}
            >
              <Printer />
              Print
            </Button>
            <Button
              variant="outline"
              className="rounded-full border-[#dab0bf] bg-white/60"
              onClick={() => window.print()}
            >
              <FileDown />
              Export as PDF
            </Button>
          </div>
        </div>
      </section>

      <ReportView data={reportQuery.data ?? null} isLoading={reportQuery.isLoading} />
    </div>
  );
}
