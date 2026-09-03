"use client";

import { motion } from "framer-motion";
import { Graph, Sparkle, ArrowRight } from "@phosphor-icons/react";
import { TopicInput } from "./TopicInput";

interface HeroSectionProps {
  onSubmit: (topic: string) => void;
}

const QUICK_TOPICS = [
  { label: "Quantum Computing", category: "Physics" },
  { label: "CRISPR Cas9", category: "Genetics" },
  { label: "Neural Attention", category: "AI / ML" },
  { label: "Plate Tectonics", category: "Geology" },
  { label: "Photosynthesis", category: "Biology" },
  { label: "Monetary Policy", category: "Economics" },
];

export function HeroSection({ onSubmit }: HeroSectionProps) {
  return (
    <div className="relative min-h-[calc(100vh-3.5rem)] flex items-center justify-center ambient-glow px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="flex flex-col items-center text-center max-w-3xl w-full"
      >
        {/* Subtle pill badge */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-sky-500/20 bg-sky-500/[0.05] px-3 py-1 text-xs font-medium text-sky-300"
        >
          <Sparkle size={12} weight="fill" className="text-sky-400" />
          <span>Cognitive Knowledge Synthesis Engine</span>
        </motion.div>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.1] mb-5"
        >
          Visual Knowledge Architecture, <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-teal-300 to-emerald-400">
            Synthesized.
          </span>
        </motion.h1>

        {/* Tagline */}
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="text-sm sm:text-base text-zinc-400 mb-8 max-w-xl leading-relaxed"
        >
          Deconstruct any domain into directed conceptual graphs, adaptive multi-level depth, and active recall assessments in seconds.
        </motion.p>

        {/* Search Input */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="w-full flex justify-center mb-6"
        >
          <TopicInput size="large" onSubmit={onSubmit} />
        </motion.div>

        {/* Quick explore pills without emojis */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.4 }}
          className="w-full flex flex-col items-center"
        >
          <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 mb-2.5">
            Curated Knowledge Seeds
          </span>
          <div className="flex flex-wrap justify-center gap-2 max-w-xl">
            {QUICK_TOPICS.map((t, i) => (
              <button
                key={t.label}
                onClick={() => onSubmit(t.label)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-zinc-400 border border-white/[0.08] bg-[#0D0E15] hover:border-sky-500/40 hover:text-sky-300 hover:bg-sky-500/[0.04] transition-all cursor-pointer"
              >
                <span className="text-zinc-200 font-medium">{t.label}</span>
                <span className="text-[10px] text-zinc-600 font-mono">({t.category})</span>
              </button>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
