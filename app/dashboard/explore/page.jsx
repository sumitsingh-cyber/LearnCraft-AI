"use client";

import React, { useEffect, useState } from "react";
import { Search } from "lucide-react";
import CourseCard from "../_components/CourseCard";
import { Button } from "../../../components/button";
import { Input } from "../../../components/input";

export default function Explore() {
  const [courseList, setCourseList] = useState([]);
  const [pageIndex, setPageIndex] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [level, setLevel] = useState("All");
  const [loading, setLoading] = useState(false);

  const fetchCourses = React.useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        pageIndex: String(pageIndex),
        search,
        level,
      });
      const response = await fetch(`/api/courses/explore?${params.toString()}`);
      if (!response.ok) throw new Error("Failed to fetch courses");
      const res = await response.json();
      setCourseList(Array.isArray(res) ? res : res.courses || []);
      setHasMore(Boolean(res.hasMore));
      setTotal(res.total ?? (Array.isArray(res) ? res.length : 0));
    } catch (error) {
      console.error("Error fetching courses:", error);
    } finally {
      setLoading(false);
    }
  }, [pageIndex, search, level]);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-extrabold text-3xl tracking-tight">Explore Courses</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Discover {total} published AI-generated courses from the community.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              value={search}
              onChange={(e) => {
                setPageIndex(0);
                setSearch(e.target.value);
              }}
              placeholder="Search topic or category..."
              aria-label="Search published courses"
              className="pl-9 w-full sm:w-60"
            />
          </div>
          <select
            value={level}
            onChange={(e) => {
              setPageIndex(0);
              setLevel(e.target.value);
            }}
            aria-label="Filter by level"
            className="h-9 rounded-md border border-input bg-card px-3 text-sm text-foreground"
          >
            <option value="All">All Levels</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-72 rounded-2xl bg-card border border-border animate-pulse" />
          ))}
        </div>
      ) : courseList.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {courseList.map((course) => (
            <CourseCard key={course.courseId} course={course} displayUser={true} />
          ))}
        </div>
      ) : (
        <div className="glass rounded-2xl p-12 text-center">
          <p className="font-semibold">No published courses matched your filter.</p>
          <p className="text-sm text-muted-foreground mt-1">
            Try another keyword or clear your filters.
          </p>
        </div>
      )}

      <div className="flex justify-between items-center pt-2">
        <Button
          variant="outline"
          onClick={() => setPageIndex((prev) => Math.max(0, prev - 1))}
          disabled={loading || pageIndex === 0}
        >
          Previous Page
        </Button>
        <span className="text-xs text-muted-foreground">Page {pageIndex + 1}</span>
        <Button
          variant="outline"
          onClick={() => setPageIndex((prev) => prev + 1)}
          disabled={loading || !hasMore}
        >
          Next Page
        </Button>
      </div>
    </div>
  );
}
