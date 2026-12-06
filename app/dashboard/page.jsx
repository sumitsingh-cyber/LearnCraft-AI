"use client";

import React from "react";
import AddCourse from "./_components/AddCourse";
import LearningAnalytics from "./_components/LearningAnalytics";
import UserCourseList from "./_components/UserCourseList";

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <AddCourse />
      <LearningAnalytics />
      <UserCourseList />
    </div>
  );
}
