"use client";

import React from "react";
import Link from "next/link";
import { useUser } from "@clerk/nextjs";
import { Button } from "../../../components/button";

export default function AddCourse() {
  const { user, isLoaded } = useUser();

  if (!isLoaded) return <p>Loading user info...</p>;

  return (
    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
      <div>
        <h2 className="text-2xl sm:text-3xl font-bold">
          Hello, <span className="gradient-text">{user?.fullName}</span>
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Create a new AI course, share with friends, and earn from it
        </p>
      </div>
      <Link href="/create-course" className="shrink-0">
        <Button className="w-full sm:w-auto cursor-pointer">
          + AI Course
        </Button>
      </Link>
    </div>
  );
}
