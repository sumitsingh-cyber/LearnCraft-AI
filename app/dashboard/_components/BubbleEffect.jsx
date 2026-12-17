"use client";

import React, { useEffect, useState } from "react";

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const handler = (e) => setReduced(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);
  return reduced;
}

export default function BubbleEffect() {
  const [bubbles, setBubbles] = useState([]);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (prefersReduced) {
      setBubbles([]);
      return;
    }

    const isMobile = window.innerWidth < 768;
    const count = isMobile ? 8 : 12;

    const newBubbles = Array.from({ length: count }).map((_, i) => ({
      id: i,
      size: Math.random() * 55 + 15,
      left: Math.random() * 100,
      animationDuration: Math.random() * 10 + 12,
      animationDelay: Math.random() * 12,
      swayDuration: Math.random() * 4 + 4,
      colorType: Math.floor(Math.random() * 3),
    }));

    setBubbles(newBubbles);
  }, [prefersReduced]);

  const getBackground = (type) => {
    if (type === 0)
      return "radial-gradient(circle at 30% 30%, rgba(168,85,247,0.35), rgba(168,85,247,0.08))";
    if (type === 1)
      return "radial-gradient(circle at 30% 30%, rgba(236,72,153,0.35), rgba(236,72,153,0.08))";
    return "radial-gradient(circle at 30% 30%, rgba(99,102,241,0.35), rgba(99,102,241,0.08))";
  };

  const getBoxShadow = (type) => {
    if (type === 0)
      return "0 0 18px rgba(168,85,247,0.18), inset 0 0 8px rgba(255,255,255,0.15)";
    if (type === 1)
      return "0 0 18px rgba(236,72,153,0.18), inset 0 0 8px rgba(255,255,255,0.15)";
    return "0 0 18px rgba(99,102,241,0.18), inset 0 0 8px rgba(255,255,255,0.15)";
  };

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {bubbles.map((bubble) => (
        <div
          key={bubble.id}
          className="absolute rounded-full opacity-0"
          style={{
            left: `${bubble.left}%`,
            bottom: "-100px",
            width: `${bubble.size}px`,
            height: `${bubble.size}px`,
            animation: `floatUp ${bubble.animationDuration}s linear ${bubble.animationDelay}s infinite, sway ${bubble.swayDuration}s ease-in-out infinite alternate`,
            background: getBackground(bubble.colorType),
            boxShadow: getBoxShadow(bubble.colorType),
            willChange: "transform, opacity",
          }}
        />
      ))}
    </div>
  );
}
