"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
import { Menu, Plus } from "lucide-react";
import { ThemeToggle } from "../../../components/ThemeToggle";

export default function Header({ onOpenSidebar }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div
      className="flex justify-between p-4 md:p-5 shadow-sm border-b border-white/10 glass items-center sticky top-0 z-40"
      style={{ paddingTop: "max(var(--safe-top, 0px), 16px)" }}
    >
      <div className="flex items-center gap-3">
        {onOpenSidebar && (
          <button
            type="button"
            onClick={onOpenSidebar}
            aria-label="Open menu"
            className="md:hidden p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}
        <Link href="/dashboard">
          <h1 className="md:hidden text-xl font-black gradient-text tracking-wide drop-shadow-md">
            LearnCraft AI
          </h1>
        </Link>
      </div>
      <div className="flex items-center gap-3">
        <Link
          href="/create-course"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white text-xs sm:text-sm font-bold shadow-md hover:shadow-lg transition-all"
        >
          <Plus className="w-4 h-4" /> New Course
        </Link>
        <ThemeToggle />
        {mounted ? (
          <UserButton
            afterSignOutUrl="/"
            appearance={{
              elements: {
                avatarBox:
                  "w-9 h-9 md:w-10 md:h-10 ring-2 ring-purple-500/50 hover:ring-pink-500 transition-all shadow-md",
              },
            }}
          />
        ) : (
          <div className="w-9 h-9 md:w-10 md:h-10 rounded-full bg-gray-700 animate-pulse ring-2 ring-gray-600" />
        )}
      </div>
    </div>
  );
}
