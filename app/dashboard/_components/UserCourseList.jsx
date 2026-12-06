"use client";

import React, { useEffect, useState, useContext } from "react";
import { useUser } from "@clerk/nextjs";
import Link from "next/link";
import { Search, Filter } from "lucide-react";
import CourseCard from "./CourseCard";
import UserCourseListContext from "../../_context/UserCourseListContext";
import { Input } from "../../../components/input";

export default function UserCourseList() {
  const { user } = useUser();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [levelFilter, setLevelFilter] = useState("All");
  const { setUserCourseList } = useContext(UserCourseListContext);

  const fetchUserCourses = React.useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/courses");
      if (!response.ok) throw new Error("Failed to fetch courses");
      const res = await response.json();
      setUserCourseList(res);
      setCourses(res);
    } catch (err) {
      console.error("Error fetching courses:", err);
    } finally {
      setLoading(false);
    }
  }, [setUserCourseList]);

  useEffect(() => {
    if (user) fetchUserCourses();
  }, [user, fetchUserCourses]);

  const filtered = courses.filter((c) => {
    const matchesSearch =
      !search.trim() ||
      c.name?.toLowerCase().includes(search.toLowerCase()) ||
      c.category?.toLowerCase().includes(search.toLowerCase());
    const matchesLevel =
      levelFilter === "All" || c.level?.toLowerCase() === levelFilter.toLowerCase();
    return matchesSearch && matchesLevel;
  });

  const inProgress = courses.filter(
    (c) => c.publish && c.progressPercent > 0 && c.progressPercent < 100
  );

  return (
    <div className="space-y-10">
      {/* Continue Learning */}
      {inProgress.length > 0 && (
        <section>
          <h2 className="text-xl font-bold mb-4">Continue Learning</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {inProgress.slice(0, 3).map((course) => (
              <CourseCard
                key={`continue-${course.courseId}`}
                course={course}
                refreshData={fetchUserCourses}
              />
            ))}
          </div>
        </section>
      )}

      {/* Search & Filter */}
      <section>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold">Your Courses</h2>
            <p className="text-sm text-muted-foreground">
              {filtered.length} course{filtered.length !== 1 ? "s" : ""} available
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search courses..."
                aria-label="Search your courses"
                className="pl-9 w-full sm:w-56"
              />
            </div>

            <div className="flex items-center gap-1.5">
              <Filter className="w-4 h-4 text-muted-foreground hidden sm:block" />
              <select
                value={levelFilter}
                onChange={(e) => setLevelFilter(e.target.value)}
                aria-label="Filter by difficulty level"
                className="h-9 rounded-md border border-input bg-card px-3 text-sm text-foreground"
              >
                <option value="All">All Levels</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-72 rounded-2xl bg-card border border-border animate-pulse" />
            ))}
          </div>
        ) : filtered.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((course) => (
              <CourseCard
                course={course}
                key={course.courseId}
                refreshData={fetchUserCourses}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 glass rounded-3xl text-center px-4">
            <div className="text-4xl mb-3">🎓</div>
            <h3 className="text-lg font-bold mb-1">
              {courses.length === 0 ? "No courses yet" : "No matching courses"}
            </h3>
            <p className="text-sm text-muted-foreground mb-5 max-w-sm">
              {courses.length === 0
                ? "Generate your first AI-powered course and start learning in seconds."
                : "Try clearing your search or level filter."}
            </p>
            {courses.length === 0 && (
              <Link
                href="/create-course"
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold shadow-md"
              >
                + Create First Course
              </Link>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
