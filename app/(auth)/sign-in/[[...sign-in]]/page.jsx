"use client";

import Link from "next/link";
import { SignIn } from "@clerk/nextjs";
import { Sparkles } from "lucide-react";

export default function SignInPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground px-4 py-12 relative overflow-hidden">
      <div className="absolute top-[-10%] left-[20%] w-96 h-96 rounded-full bg-indigo-500/15 blur-[120px] pointer-events-none" />
      <div className="mb-6 flex items-center gap-2.5">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white shadow-lg">
          <Sparkles className="w-5 h-5" />
        </div>
        <Link href="/" className="text-2xl font-bold gradient-text">
          LearnCraft AI
        </Link>
      </div>

      <SignIn
        signUpUrl="/sign-up"
        fallbackRedirectUrl="/dashboard"
      />

      <p className="text-sm text-muted-foreground mt-6">
        New to LearnCraft AI?{" "}
        <Link href="/sign-up" className="text-indigo-500 hover:underline font-medium">
          Create an account
        </Link>
      </p>
    </div>
  );
}
