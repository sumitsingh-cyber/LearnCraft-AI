"use client";

import React, { useEffect, useState } from "react";
import { Button } from "../../components/button";
import Link from "next/link";
import {
  SignedIn,
  SignedOut,
  SignInButton,
  SignUpButton,
  UserButton,
} from "@clerk/nextjs";
import { ThemeToggle } from "../../components/ThemeToggle";

export default function Header() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="flex justify-between items-center p-4 sm:p-5 shadow-sm border-b border-white/10 glass sticky top-0 z-50">
      <Link href="/">
        <h1 className="text-xl md:text-2xl font-black gradient-text cursor-pointer">
          LearnCraft AI
        </h1>
      </Link>
      <div className="flex gap-3 items-center">
        <ThemeToggle />
        {mounted && (
          <>
            <SignedOut>
              <SignInButton mode="modal">
                <Button variant="ghost">Sign In</Button>
              </SignInButton>
              <SignUpButton mode="modal">
                <Button className="bg-gradient-to-r from-purple-600 to-pink-600 text-white">
                  Sign Up
                </Button>
              </SignUpButton>
            </SignedOut>
            <SignedIn>
              <Link href="/dashboard">
                <Button variant="ghost">Dashboard</Button>
              </Link>
              <UserButton afterSignOutUrl="/" />
            </SignedIn>
          </>
        )}
      </div>
    </div>
  );
}
