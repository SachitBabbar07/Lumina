"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Check, CheckCircle } from "@phosphor-icons/react";
import { ConceptNode, CATEGORY_COLORS } from "@/types";

interface ProgressTrackerProps {
  nodes: ConceptNode[];
}

export function ProgressTracker({ nodes }: ProgressTrackerProps) {
  const [understood, setUnderstood] = useState<Set<string>>(new Set());

  const toggleUnderstood = (nodeId: string) => {
    setUnderstood((prev) => {
      const next = new Set(prev);
      if (next.has(nodeId)) {
        next.delete(nodeId);
      } else {
        next.add(nodeId);
      }
      return next;
    });
  };

  const progress = nodes.length > 0 ? Math.round((understood.size / nodes.length) * 100) : 0;

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, delay: 0.6 }}
      className="fixed left-4 top-36 z-30 w-56 rounded-xl overflow-hidden border border-white/[0.08] bg-[#0A0C12]/90 backdrop-blur-xl shadow-xl"
    >
      {/* Header */}
      <div className="p-3 border-b border-white/[0.06]">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">
            Comprehension
          </span>
          <span className="text-xs font-mono font-semibold text-sky-400">
            {progress}%
          </span>
        </div>
        {/* Progress bar */}
        <div className="w-full h-1 rounded-full bg-white/[0.08] overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{ backgroundColor: progress === 100 ? "#34D399" : "#38BDF8" }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      {/* Concept checklist */}
      <div className="max-h-56 overflow-y-auto p-1.5 divide-y divide-white/[0.02]">
        {nodes.map((node) => {
          const isChecked = understood.has(node.id);
          const colors = CATEGORY_COLORS[node.category];
          return (
            <button
              key={node.id}
              onClick={() => toggleUnderstood(node.id)}
              className="w-full flex items-center gap-2.5 px-2 py-1.5 rounded-lg text-left hover:bg-white/[0.03] transition-colors group"
            >
              {/* Checkbox */}
              <div
                className="w-3.5 h-3.5 rounded flex items-center justify-center shrink-0 transition-all"
                style={{
                  backgroundColor: isChecked ? colors.border : "transparent",
                  border: `1.5px solid ${isChecked ? colors.border : "rgba(255,255,255,0.2)"}`,
                }}
              >
                {isChecked && <Check size={9} weight="bold" className="text-black" />}
              </div>
              {/* Label */}
              <span
                className={`text-xs truncate transition-all ${
                  isChecked ? "text-zinc-500 line-through" : "text-zinc-300 group-hover:text-white"
                }`}
              >
                {node.label}
              </span>
              {/* Category dot */}
              <div
                className="w-1.5 h-1.5 rounded-full shrink-0 ml-auto opacity-70"
                style={{ backgroundColor: colors.border }}
              />
            </button>
          );
        })}
      </div>

      {/* Completion status */}
      {progress === 100 && (
        <div className="p-2.5 border-t border-white/[0.06] bg-emerald-500/10 flex items-center justify-center gap-1.5 text-center">
          <CheckCircle size={13} weight="fill" className="text-emerald-400" />
          <span className="text-[11px] text-emerald-300 font-medium">Topic Mastered</span>
        </div>
      )}
    </motion.div>
  );
}
