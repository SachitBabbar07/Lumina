"use client";

import { motion } from "framer-motion";
import { GitBranch, Circle, ArrowRight, BarChart3 } from "lucide-react";
import { ConceptMap, CATEGORY_COLORS, CategoryType } from "@/types";

interface StatsBarProps {
  conceptMap: ConceptMap;
}

export function StatsBar({ conceptMap }: StatsBarProps) {
  const { nodes, edges, summary } = conceptMap;

  // Count categories
  const categoryCounts: Partial<Record<CategoryType, number>> = {};
  nodes.forEach((n) => {
    categoryCounts[n.category] = (categoryCounts[n.category] || 0) + 1;
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.5 }}
      className="fixed top-16 left-1/2 -translate-x-1/2 z-30 max-w-2xl w-full px-4"
    >
      <div
        className="rounded-xl p-4"
        style={{
          backgroundColor: "rgba(17, 24, 39, 0.9)",
          backdropFilter: "blur(16px)",
          border: "1px solid #1F2937",
        }}
      >
        {/* Summary text */}
        <p className="text-sm text-gray-300 leading-relaxed mb-3">{summary}</p>

        {/* Stats row */}
        <div className="flex items-center gap-4 flex-wrap">
          {/* Node count */}
          <div className="flex items-center gap-1.5">
            <Circle size={12} className="text-indigo-400" fill="#818CF8" />
            <span className="text-xs text-gray-400">
              <span className="text-gray-200 font-semibold">{nodes.length}</span> concepts
            </span>
          </div>

          {/* Edge count */}
          <div className="flex items-center gap-1.5">
            <GitBranch size={12} className="text-indigo-400" />
            <span className="text-xs text-gray-400">
              <span className="text-gray-200 font-semibold">{edges.length}</span> connections
            </span>
          </div>

          <div className="h-3 w-px bg-gray-700" />

          {/* Category breakdown chips */}
          {Object.entries(categoryCounts).map(([cat, count]) => {
            const colors = CATEGORY_COLORS[cat as CategoryType];
            return (
              <div key={cat} className="flex items-center gap-1">
                <div
                  className="w-2 h-2 rounded-sm"
                  style={{ backgroundColor: colors.border }}
                />
                <span className="text-[11px] text-gray-500">
                  {count} {colors.label.toLowerCase()}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
