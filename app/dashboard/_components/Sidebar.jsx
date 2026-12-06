"use client";

import React, { useContext, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Compass,
  Home,
  LogOut,
  Settings,
  ShieldCheck,
  Sparkles,
  Video,
  X,
} from "lucide-react";
import { UserButton, useClerk } from "@clerk/nextjs";
import { Progress } from "../../../components/progress";
import UserCourseListContext from "../../_context/UserCourseListContext";
import { cn } from "../../../lib/utils";

function Sidebar({ closeSidebar }) {
  const { signOut } = useClerk();
  const { userCourseList } = useContext(UserCourseListContext);
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const menu = [
    { id: "home", title: "Dashboard", icon: Home, path: "/dashboard" },
    { id: "explore", title: "Explore Courses", icon: Compass, path: "/dashboard/explore" },
    { id: "video-intel", title: "Video Intelligence", icon: Video, path: "/dashboard/video-intel" },
    { id: "settings", title: "Goals & Settings", icon: Settings, path: "/dashboard/settings" },
    { id: "upgrade", title: "Plans & Upgrade", icon: ShieldCheck, path: "/dashboard/upgrade" },
  ];

  const coursesCount = Array.isArray(userCourseList) ? userCourseList.length : 0;

  return (
    <div className="flex w-64 h-full flex-col overflow-y-auto bg-sidebar text-sidebar-foreground">
      {/* Brand */}
      <div className="flex justify-between items-center h-16 px-5 border-b border-sidebar-border">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white shadow">
            <Sparkles className="w-4 h-4" />
          </div>
          <span className="text-lg font-bold gradient-text">LearnCraft AI</span>
        </Link>
        {closeSidebar && (
          <button
            type="button"
            aria-label="Close sidebar"
            className="md:hidden p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent"
            onClick={closeSidebar}
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav aria-label="Dashboard navigation" className="flex-1 p-4 space-y-1.5">
        {menu.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.path;

          return (
            <Link
              key={item.id}
              href={item.path}
              onClick={() => closeSidebar && closeSidebar()}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all",
                isActive
                  ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/20"
                  : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              )}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.title}</span>
            </Link>
          );
        })}

        <button
          type="button"
          onClick={async () => {
            await signOut();
            window.location.href = "/";
          }}
          className="w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-muted-foreground hover:bg-rose-500/10 hover:text-rose-500 transition-colors"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Sign Out</span>
        </button>
      </nav>

      {/* Usage & Profile */}
      <div className="p-4 space-y-4 border-t border-sidebar-border">
        <div className="p-4 rounded-2xl bg-card border border-border">
          <div className="flex justify-between items-center mb-2 text-xs">
            <span className="font-semibold text-muted-foreground">Courses Created</span>
            <span className="font-bold text-indigo-500">{coursesCount} / 5 Free</span>
          </div>
          <Progress value={Math.min(100, (coursesCount / 5) * 100)} className="h-2" />
          <Link
            href="/dashboard/upgrade"
            className="block text-xs text-muted-foreground hover:text-indigo-500 mt-2.5 font-medium"
          >
            Upgrade for unlimited courses →
          </Link>
        </div>

        <div className="flex items-center gap-3 p-2.5 rounded-xl bg-card border border-border">
          {mounted ? (
            <UserButton showName={true} />
          ) : (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-muted animate-pulse" />
              <div className="h-3 w-20 bg-muted animate-pulse rounded" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Sidebar;
