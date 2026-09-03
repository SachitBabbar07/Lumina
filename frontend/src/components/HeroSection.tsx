"use client";

import { motion } from "framer-motion";
import { Sparkles, Zap } from "lucide-react";
import { TopicInput } from "./TopicInput";

interface HeroSectionProps {
  onSubmit: (topic: string) => void;
}

const QUICK_TOPICS = [
  { label: "Photosynthesis", emoji: "🌱" },
  { label: "World War II", emoji: "⚔️" },
  { label: "Machine Learning", emoji: "🤖" },
  { label: "Solar System", emoji: "🪐" },
  { label: "DNA Replication", emoji: "🧬" },
  { label: "Climate Change", emoji: "🌍" },
];

export function HeroSection({ onSubmit }: HeroSectionProps) {
  return (
    <div className="relative min-h-screen flex items-center justify-center aurora-bg">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="flex flex-col items-center text-center px-4"
      >
        {/* Logo icon */}
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mb-6"
        >
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center"
            style={{
              backgroundColor: "rgba(129, 140, 248, 0.1)",
              border: "1px solid rgba(129, 140, 248, 0.2)",
            }}
          >
            <Sparkles size={28} className="text-indigo-400" />
          </div>
        </motion.div>

        {/* Title */}
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-5xl font-bold text-gray-50 tracking-tight mb-4"
          style={{ letterSpacing: "-0.02em" }}
        >
          LUMINA
        </motion.h1>

        {/* Tagline */}
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="text-lg text-gray-400 mb-8 max-w-md"
        >
          Type any topic. Watch AI build your knowledge map.
        </motion.p>

        {/* Search Input */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="w-full flex justify-center"
        >
          <TopicInput size="large" onSubmit={onSubmit} />
        </motion.div>

        {/* Quick topic chips */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="mt-6"
        >
          <div className="flex items-center gap-1.5 mb-3">
            <Zap size={12} className="text-gray-600" />
            <span className="text-xs text-gray-600 font-medium">Quick explore</span>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {QUICK_TOPICS.map((t, i) => (
              <motion.button
                key={t.label}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.7 + i * 0.05 }}
                onClick={() => onSubmit(t.label)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs text-gray-400 
                           hover:text-indigo-400 transition-all duration-200 cursor-pointer"
                style={{
                  backgroundColor: "#111827",
                  border: "1px solid #1F2937",
                }}
                whileHover={{
                  borderColor: "rgba(129, 140, 248, 0.3)",
                  backgroundColor: "rgba(129, 140, 248, 0.05)",
                }}
              >
                <span>{t.emoji}</span>
                <span>{t.label}</span>
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Footer badge */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 1 }}
          className="mt-10 flex items-center gap-2 px-3 py-1.5 rounded-full text-xs text-gray-600"
          style={{ backgroundColor: "rgba(17, 24, 39, 0.5)", border: "1px solid #1F2937" }}
        >
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          Powered by GPT-4 · Press Enter to explore
        </motion.div>
      </motion.div>
    </div>
  );
}
