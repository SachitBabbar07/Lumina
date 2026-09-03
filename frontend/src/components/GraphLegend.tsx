"use client";

import { motion } from "framer-motion";
import { Brain, Workflow, Box, Calendar, User, BookOpen } from "lucide-react";
import { CATEGORY_COLORS, CategoryType } from "@/types";

const LEGEND_ITEMS: { category: CategoryType; Icon: React.ElementType }[] = [
  { category: "core", Icon: Brain },
  { category: "process", Icon: Workflow },
  { category: "component", Icon: Box },
  { category: "event", Icon: Calendar },
  { category: "person", Icon: User },
  { category: "definition", Icon: BookOpen },
];

export function GraphLegend() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 1.5 }}
      className="fixed top-16 left-4 z-30 rounded-xl p-3"
      style={{
        backgroundColor: "rgba(17, 24, 39, 0.85)",
        backdropFilter: "blur(12px)",
        border: "1px solid #1F2937",
      }}
    >
      <p className="text-[10px] font-medium text-gray-500 uppercase tracking-wider mb-2">
        Legend
      </p>
      <div className="space-y-1.5">
        {LEGEND_ITEMS.map(({ category, Icon }) => {
          const colors = CATEGORY_COLORS[category];
          return (
            <div key={category} className="flex items-center gap-2">
              <div
                className="w-2.5 h-2.5 rounded-sm"
                style={{ backgroundColor: colors.border }}
              />
              <Icon size={11} style={{ color: colors.text }} />
              <span className="text-[11px] text-gray-400">{colors.label}</span>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
