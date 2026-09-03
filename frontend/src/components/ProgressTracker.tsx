"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Circle } from "lucide-react";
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
      transition={{ duration: 0.4, delay: 2 }}
      className="fixed left-4 top-40 z-30 w-52 rounded-xl overflow-hidden"
      style={{
        backgroundColor: "rgba(17, 24, 39, 0.9)",
        backdropFilter: "blur(12px)",
        border: "1px solid #1F2937",
      }}
    >
      {/* Header */}
      <div className="p-3 border-b border-gray-800">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-medium text-gray-500 uppercase tracking-wider">
            Progress
          </span>
          <span className="text-xs font-semibold text-indigo-400">{progress}%</span>
        </div>
        {/* Progress bar */}
        <div className="w-full h-1.5 rounded-full bg-gray-800">
          <motion.div
            className="h-full rounded-full"
            style={{ backgroundColor: progress === 100 ? "#34D399" : "#818CF8" }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      {/* Concept checklist */}
      <div className="max-h-60 overflow-y-auto p-1.5">
        {nodes.map((node) => {
          const isChecked = understood.has(node.id);
          const colors = CATEGORY_COLORS[node.category];
          return (
            <button
              key={node.id}
              onClick={() => toggleUnderstood(node.id)}
              className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-left hover:bg-gray-800/50 transition-colors"
            >
              {/* Checkbox */}
              <div
                className="w-4 h-4 rounded flex items-center justify-center shrink-0 transition-all"
                style={{
                  backgroundColor: isChecked ? colors.border : "transparent",
                  border: `1.5px solid ${isChecked ? colors.border : "#4B5563"}`,
                }}
              >
                {isChecked && <Check size={10} className="text-white" strokeWidth={3} />}
              </div>
              {/* Label */}
              <span
                className={`text-xs truncate transition-all ${
                  isChecked ? "text-gray-500 line-through" : "text-gray-300"
                }`}
              >
                {node.label}
              </span>
              {/* Category dot */}
              <div
                className="w-1.5 h-1.5 rounded-full shrink-0 ml-auto"
                style={{ backgroundColor: colors.border }}
              />
            </button>
          );
        })}
      </div>

      {/* Completion message */}
      {progress === 100 && (
        <div className="p-3 border-t border-gray-800 text-center">
          <span className="text-xs text-emerald-400 font-medium">🎉 All concepts mastered!</span>
        </div>
      )}
    </motion.div>
  );
}
