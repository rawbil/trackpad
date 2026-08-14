"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  SignedIn,
  SignedOut,
  SignInButton,
  SignUpButton,
  UserButton,
  useUser,
} from "@clerk/nextjs";
import { CalendarRange, FileHeart, HeartHandshake, Sparkles, Waves } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";

const navItems = [
  { href: "/today", label: "Today", icon: Waves },
  { href: "/calendar", label: "Calendar", icon: CalendarRange },
  { href: "/insights", label: "Insights", icon: Sparkles },
  { href: "/report", label: "Report", icon: FileHeart },
  { href: "/about", label: "About", icon: HeartHandshake },
];

export default function Navbar() {
  const pathname = usePathname();
  const { user } = useUser();

  return (
    <header className="glass-panel sticky top-5 z-40 px-5 py-4">
      <nav className="flex flex-wrap items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3">
          <div className="rounded-2xl bg-[linear-gradient(135deg,#c44f79_0%,#f0a46f_100%)] px-3 py-2 text-sm font-bold uppercase tracking-[0.18em] text-white">
            TP
          </div>
          <div>
            <p className="text-sm uppercase tracking-[0.26em] text-[#a76d80]">
              Trackpad
            </p>
            <p className="text-sm text-[#714a59]">Menstrual health tracker</p>
          </div>
        </Link>

        <ul className="hidden items-center gap-2 lg:flex">
          {navItems.map((item) => {
            const isActive =
              pathname === item.href || pathname?.startsWith(`${item.href}/`);

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors",
                    isActive
                      ? "bg-[#ffe7ef] text-[#bf557a]"
                      : "text-[#7b5563] hover:bg-white/70",
                  )}
                >
                  <item.icon className="size-4" />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-3">
          <SignedOut>
            <SignInButton mode="modal">
              <Button
                variant="outline"
                className="rounded-full border-[#d7adb9] bg-white/70 text-[#7a4a5b]"
              >
                Sign In
              </Button>
            </SignInButton>
            <SignUpButton mode="modal">
              <Button className="rounded-full">Create account</Button>
            </SignUpButton>
          </SignedOut>

          <SignedIn>
            <div className="hidden text-right sm:block">
              <p className="text-sm text-[#8e6473]">Welcome back</p>
              <p className="font-semibold text-[#4f2437]">
                {user?.firstName || user?.username || "Tracker user"}
              </p>
            </div>
            <UserButton
              appearance={{
                elements: {
                  avatarBox: {
                    width: "42px",
                    height: "42px",
                  },
                },
              }}
            />
          </SignedIn>
        </div>
      </nav>
    </header>
  );
}
