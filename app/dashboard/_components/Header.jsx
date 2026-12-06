"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, Plus } from "lucide-react";
import { UserButton, useUser } from "@clerk/nextjs";
import { Button } from "../../../components/button";
import { ThemeToggle } from "../../../components/ThemeToggle";

export default function Header({ setOpenSidebar }) {
  const [mounted, setMounted] = useState(false);
  const { user } = useUser();

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <header className="h-16 px-4 sm:px-6 border-b border-border bg-background/85 backdrop-blur-xl flex items-center justify-between gap-4 sticky top-0 z-30">
      <div className="flex items-center gap-3">
        {setOpenSidebar && (
          <button
            type="button"
            aria-label="Open navigation menu"
            onClick={() => setOpenSidebar(true)}
            className="md:hidden p-2 rounded-xl border border-border bg-card text-foreground hover:bg-accent"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}
        {mounted && user && (
          <div className="hidden sm:flex flex-col">
            <span className="text-xs text-muted-foreground">Welcome back</span>
            <span className="text-sm font-bold leading-tight">
              {user.firstName || user.fullName || "Learner"}
            </span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2.5">
        <Link href="/create-course">
          <Button
            size="sm"
            className="bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-sm"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            New Course
          </Button>
        </Link>
        <ThemeToggle />
        {mounted && (
          <div className="pl-1">
            <UserButton afterSignOutUrl="/" />
          </div>
        )}
      </div>
    </header>
  );
}
