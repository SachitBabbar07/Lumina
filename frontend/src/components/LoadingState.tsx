"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Brain, Sparkle, GitFork, Graph } from "@phosphor-icons/react";

const STEPS = [
  { message: "Analyzing semantic domain...", icon: Brain, color: "#38BDF8" },
  { message: "Decomposing concept topology...", icon: Sparkle, color: "#34D399" },
  { message: "Resolving directed relationships...", icon: GitFork, color: "#60A5FA" },
  { message: "Generating cognitive graph layout...", icon: Graph, color: "#94A3B8" },
];

export function LoadingState() {
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setStepIndex((prev) => (prev + 1) % STEPS.length);
    }, 1400);
    return () => clearInterval(interval);
  }, []);

  const currentStep = STEPS[stepIndex];
  const Icon = currentStep.icon;

  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-40 bg-[#08090C]/90 backdrop-blur-md"
    >
      <div className="flex flex-col items-center gap-6">
        {/* Animated rings */}
        <div className="relative w-20 h-20 flex items-center justify-center">
          {/* Outer ring */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0 rounded-full"
            style={{
              border: `2px solid transparent`,
              borderTopColor: currentStep.color,
              borderRightColor: `${currentStep.color}30`,
            }}
          />
          {/* Middle ring */}
          <motion.div
            animate={{ rotate: -360 }}
            transition={{ duration: 4.5, repeat: Infinity, ease: "linear" }}
            className="absolute inset-2 rounded-full"
            style={{
              border: `1.5px solid transparent`,
              borderBottomColor: `${currentStep.color}60`,
              borderLeftColor: `${currentStep.color}15`,
            }}
          />
          {/* Subtle pulse */}
          <motion.div
            animate={{ scale: [1, 1.2, 1], opacity: [0.15, 0.05, 0.15] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="absolute inset-0 rounded-full"
            style={{ backgroundColor: `${currentStep.color}15` }}
          />
          {/* Center icon */}
          <motion.div
            key={stepIndex}
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.7, opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <Icon size={26} color={currentStep.color} weight="bold" />
          </motion.div>
        </div>

        {/* Cycling message */}
        <div className="h-6 relative flex flex-col items-center">
          <AnimatePresence mode="wait">
            <motion.p
              key={stepIndex}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25 }}
              className="text-xs sm:text-sm font-medium text-center text-zinc-300 font-mono tracking-wide"
            >
              {currentStep.message}
            </motion.p>
          </AnimatePresence>
        </div>

        {/* Progress indicator dots */}
        <div className="flex gap-1.5">
          {STEPS.map((step, i) => (
            <div
              key={i}
              className="w-1.5 h-1.5 rounded-full transition-all duration-300"
              style={{
                backgroundColor: i <= stepIndex ? step.color : "#27272A",
                transform: i === stepIndex ? "scale(1.3)" : "scale(1)",
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
