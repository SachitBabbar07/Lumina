"use client";

import { motion } from "framer-motion";
import { 
  Target, 
  GitFork, 
  Cube, 
  Clock, 
  User, 
  BookBookmark 
} from "@phosphor-icons/react";
import { CATEGORY_COLORS, CategoryType } from "@/types";

const LEGEND_ITEMS: { category: CategoryType; icon: React.ElementType }[] = [
  { category: "core", icon: Target },
  { category: "process", icon: GitFork },
  { category: "component", icon: Cube },
  { category: "event", icon: Clock },
  { category: "person", icon: User },
  { category: "definition", icon: BookBookmark },
];

export function GraphLegend() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.8 }}
      className="fixed top-20 left-4 z-20 rounded-xl p-3 border border-white/[0.08] bg-[#0A0C12]/90 backdrop-blur-xl shadow-lg"
    >
      <p className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider mb-2 font-mono">
        Semantic Classes
      </p>
      <div className="space-y-1.5">
        {LEGEND_ITEMS.map(({ category, icon: Icon }) => {
          const colors = CATEGORY_COLORS[category];
          return (
            <div key={category} className="flex items-center gap-2">
              <div
                className="w-2 h-2 rounded-sm shrink-0"
                style={{ backgroundColor: colors.border }}
              />
              <Icon size={11} color={colors.text} weight="bold" />
              <span className="text-[11px] text-zinc-400 font-medium">{colors.label}</span>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
