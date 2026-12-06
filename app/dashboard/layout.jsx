"use client";

import React, { useState } from "react";
import Sidebar from "./_components/Sidebar";
import Header from "./_components/Header";
import UserCourseListContext from "../_context/UserCourseListContext";

export default function DashboardLayout({ children }) {
  const [userCourseList, setUserCourseList] = useState([]);
  const [openSidebar, setOpenSidebar] = useState(false);

  return (
    <UserCourseListContext.Provider value={{ userCourseList, setUserCourseList }}>
      <div className="flex h-screen overflow-hidden bg-background text-foreground">
        {/* Desktop Sidebar */}
        <aside className="w-64 shrink-0 hidden md:block border-r border-border bg-sidebar">
          <Sidebar />
        </aside>

        {/* Mobile Sidebar Overlay */}
        {openSidebar && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm md:hidden flex">
            <div className="h-full w-64 bg-sidebar border-r border-border animate-in slide-in-from-left">
              <Sidebar closeSidebar={() => setOpenSidebar(false)} />
            </div>
            <div className="flex-1 h-full" onClick={() => setOpenSidebar(false)} />
          </div>
        )}

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col overflow-hidden min-w-0">
          <Header setOpenSidebar={setOpenSidebar} />
          <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">{children}</div>
          </main>
        </div>
      </div>
    </UserCourseListContext.Provider>
  );
}
