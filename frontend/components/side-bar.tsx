"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarRange, FileHeart, Sparkles, Waves } from "lucide-react";
import { cn } from "@/lib/utils";

const mobileNavItems = [
  { href: "/today", label: "Today", icon: Waves },
  { href: "/calendar", label: "Calendar", icon: CalendarRange },
  { href: "/insights", label: "Insights", icon: Sparkles },
  { href: "/report", label: "Report", icon: FileHeart },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-4 z-40 mx-auto flex w-[calc(100%-2rem)] max-w-xl justify-center lg:hidden">
      <div className="glass-panel flex w-full items-center justify-between px-3 py-2">
        {mobileNavItems.map((item) => {
          const isActive =
            pathname === item.href || pathname?.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex min-w-0 flex-1 flex-col items-center gap-1 rounded-2xl px-2 py-2 text-xs font-semibold transition-colors",
                isActive
                  ? "bg-[#ffe7ef] text-[#bf557a]"
                  : "text-[#7d5967] hover:bg-white/70",
              )}
            >
              <item.icon className="size-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
