"use client";

import { motion } from "framer-motion";
import { GitBranch, CirclesFour } from "@phosphor-icons/react";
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
      transition={{ duration: 0.3, delay: 0.4 }}
      className="fixed top-16 left-1/2 -translate-x-1/2 z-30 max-w-2xl w-full px-4"
    >
      <div className="rounded-xl p-4 border border-white/[0.08] bg-[#0A0C12]/90 backdrop-blur-xl shadow-xl">
        {/* Summary text */}
        <p className="text-xs text-zinc-300 leading-relaxed mb-3">
          {summary}
        </p>

        {/* Stats row */}
        <div className="flex items-center gap-4 flex-wrap border-t border-white/[0.06] pt-2.5">
          {/* Node count */}
          <div className="flex items-center gap-1.5">
            <CirclesFour size={13} weight="bold" className="text-sky-400" />
            <span className="text-xs text-zinc-400">
              <span className="text-zinc-100 font-semibold">{nodes.length}</span> concepts
            </span>
          </div>

          {/* Edge count */}
          <div className="flex items-center gap-1.5">
            <GitBranch size={13} weight="bold" className="text-emerald-400" />
            <span className="text-xs text-zinc-400">
              <span className="text-zinc-100 font-semibold">{edges.length}</span> connections
            </span>
          </div>

          <div className="h-3 w-px bg-white/[0.1] hidden sm:block" />

          {/* Category breakdown chips */}
          <div className="flex items-center gap-2 flex-wrap">
            {Object.entries(categoryCounts).map(([cat, count]) => {
              const colors = CATEGORY_COLORS[cat as CategoryType];
              return (
                <div key={cat} className="flex items-center gap-1">
                  <div
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ backgroundColor: colors.border }}
                  />
                  <span className="text-[10px] text-zinc-500 font-mono">
                    {count} {colors.label.toLowerCase()}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
