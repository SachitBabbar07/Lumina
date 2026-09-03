"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Brain, Network, Sparkles, Map } from "lucide-react";

const STEPS = [
  { message: "Analyzing topic...", icon: Brain, color: "#818CF8" },
  { message: "Extracting concepts...", icon: Sparkles, color: "#34D399" },
  { message: "Mapping relationships...", icon: Network, color: "#60A5FA" },
  { message: "Building your knowledge map...", icon: Map, color: "#A78BFA" },
];

export function LoadingState() {
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setStepIndex((prev) => (prev + 1) % STEPS.length);
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  const currentStep = STEPS[stepIndex];
  const Icon = currentStep.icon;

  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-40"
      style={{ backgroundColor: "#0A0E1A" }}
    >
      <div className="flex flex-col items-center gap-8">
        {/* Animated rings */}
        <div className="relative w-24 h-24 flex items-center justify-center">
          {/* Outer ring */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0 rounded-full"
            style={{
              border: `2px solid transparent`,
              borderTopColor: currentStep.color,
              borderRightColor: `${currentStep.color}40`,
            }}
          />
          {/* Middle ring */}
          <motion.div
            animate={{ rotate: -360 }}
            transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
            className="absolute inset-2 rounded-full"
            style={{
              border: `1.5px solid transparent`,
              borderBottomColor: `${currentStep.color}60`,
              borderLeftColor: `${currentStep.color}20`,
            }}
          />
          {/* Glow pulse */}
          <motion.div
            animate={{ scale: [1, 1.3, 1], opacity: [0.2, 0.05, 0.2] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="absolute inset-0 rounded-full"
            style={{ backgroundColor: `${currentStep.color}10` }}
          />
          {/* Center icon */}
          <motion.div
            key={stepIndex}
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.5, opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Icon size={28} style={{ color: currentStep.color }} />
          </motion.div>
        </div>

        {/* Cycling message */}
        <div className="h-8 relative flex flex-col items-center">
          <AnimatePresence mode="wait">
            <motion.p
              key={stepIndex}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="text-base font-medium text-center"
              style={{ color: currentStep.color }}
            >
              {currentStep.message}
            </motion.p>
          </AnimatePresence>
        </div>

        {/* Progress dots */}
        <div className="flex gap-2">
          {STEPS.map((step, i) => (
            <div
              key={i}
              className="w-2 h-2 rounded-full transition-all duration-300"
              style={{
                backgroundColor: i <= stepIndex ? step.color : "#374151",
                transform: i === stepIndex ? "scale(1.3)" : "scale(1)",
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
