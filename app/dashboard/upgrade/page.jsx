"use client";

import React, { useState } from "react";
import { CheckCircle2, Rocket, Shield, Sparkles } from "lucide-react";
import { Button } from "../../../components/button";
import { useToast } from "../../../components/Toast";

export default function UpgradePage() {
  const { toast } = useToast();
  const [selectedPlan, setSelectedPlan] = useState("Starter");

  const plans = [
    {
      name: "Starter",
      price: "Free",
      icon: Sparkles,
      features: [
        "Generate up to 5 AI courses",
        "AI Personal Tutor & RAG citations",
        "Adaptive chapter quizzes & flashcards",
        "Video Intelligence transcript analysis",
      ],
      button: "Current Plan",
      active: true,
    },
    {
      name: "Pro",
      price: "$19/mo",
      icon: Rocket,
      features: [
        "Generate up to 50 AI courses",
        "Priority Groq model throughput",
        "Unlimited study notes & flashcard decks",
        "Detailed weak-topic analytics",
        "Priority support",
      ],
      button: "Request Pro Access",
      active: false,
      highlighted: true,
    },
    {
      name: "Team",
      price: "$49/mo",
      icon: Shield,
      features: [
        "Unlimited course generations",
        "Shared team curricula & analytics",
        "Custom learning goals & tracks",
        "Dedicated onboarding support",
      ],
      button: "Contact Team Sales",
      active: false,
    },
  ];

  const handlePlanAction = (planName) => {
    setSelectedPlan(planName);
    toast({
      title: `${planName} plan inquiry noted`,
      description:
        "Billing checkout is not enabled in this workspace; you currently have full access to all AI learning features.",
      variant: "info",
    });
  };

  return (
    <div className="max-w-5xl mx-auto space-y-10">
      <div className="text-center max-w-2xl mx-auto">
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
          Plans Built for <span className="gradient-text">Continuous Mastery</span>
        </h1>
        <p className="text-muted-foreground mt-2 text-sm sm:text-base">
          Start free with full AI Tutor, Adaptive Quizzes, and Video Intelligence.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan) => {
          const Icon = plan.icon;
          const isSelected = selectedPlan === plan.name;
          return (
            <div
              key={plan.name}
              className={`glass rounded-3xl p-7 flex flex-col justify-between relative ${
                plan.highlighted ? "border-indigo-500 shadow-lg shadow-indigo-500/15" : ""
              }`}
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h2 className="text-2xl font-bold">{plan.name}</h2>
                <p className="text-3xl font-extrabold mt-2 mb-6">{plan.price}</p>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((f, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Button
                disabled={plan.active}
                variant={plan.active ? "outline" : "default"}
                onClick={() => handlePlanAction(plan.name)}
                className={
                  !plan.active
                    ? "w-full bg-gradient-to-r from-indigo-600 to-violet-600 text-white"
                    : "w-full"
                }
              >
                {isSelected && !plan.active ? "Requested" : plan.button}
              </Button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
