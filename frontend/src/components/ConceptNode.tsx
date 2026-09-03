"use client";

import { memo, useState } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { motion } from "framer-motion";
import { Brain, Workflow, Box, Calendar, User, BookOpen } from "lucide-react";
import { ConceptNode as ConceptNodeType, CATEGORY_COLORS, CategoryType } from "@/types";

const CATEGORY_ICONS: Record<CategoryType, React.ElementType> = {
  core: Brain,
  process: Workflow,
  component: Box,
  event: Calendar,
  person: User,
  definition: BookOpen,
};

function ConceptNodeComponent({ data, selected }: NodeProps) {
  const nodeData = data as unknown as ConceptNodeType;
  const colors = CATEGORY_COLORS[nodeData.category] || CATEGORY_COLORS.core;
  const Icon = CATEGORY_ICONS[nodeData.category] || Brain;
  const [isHovered, setIsHovered] = useState(false);

  const isActive = selected || isHovered;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="relative group"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!w-2 !h-2 !border-0 !opacity-0"
        style={{ background: colors.border }}
      />

      {/* Glow effect behind the card */}
      <div
        className="absolute -inset-1 rounded-xl transition-opacity duration-300"
        style={{
          background: `radial-gradient(circle, ${colors.border}15 0%, transparent 70%)`,
          opacity: isActive ? 1 : 0,
        }}
      />

      <div
        className="relative w-[200px] rounded-xl cursor-pointer transition-all duration-200"
        style={{
          backgroundColor: isActive ? "#1a2235" : "#111827",
          borderLeft: `4px solid ${colors.border}`,
          borderTop: `1px solid ${isActive ? `${colors.border}60` : "#374151"}`,
          borderRight: `1px solid ${isActive ? `${colors.border}60` : "#374151"}`,
          borderBottom: `1px solid ${isActive ? `${colors.border}60` : "#374151"}`,
          boxShadow: isActive
            ? `0 0 24px ${colors.border}20, 0 4px 16px rgba(0,0,0,0.3)`
            : "0 2px 8px rgba(0,0,0,0.2)",
          transform: isHovered ? "scale(1.03)" : "scale(1)",
        }}
      >
        <div className="p-3">
          {/* Category icon + label row */}
          <div className="flex items-center gap-1.5 mb-1.5">
            <div
              className="w-5 h-5 rounded flex items-center justify-center"
              style={{ backgroundColor: colors.bg }}
            >
              <Icon size={11} style={{ color: colors.text }} strokeWidth={2.5} />
            </div>
            <span
              className="text-[10px] font-medium uppercase tracking-wider"
              style={{ color: colors.text }}
            >
              {colors.label}
            </span>
          </div>

          {/* Concept name */}
          <h3 className="text-[13px] font-semibold text-gray-50 leading-tight mb-1">
            {nodeData.label}
          </h3>

          {/* Description */}
          <p className="text-[11px] text-gray-400 leading-snug line-clamp-2">
            {nodeData.description}
          </p>
        </div>

        {/* Active indicator dot */}
        {selected && (
          <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full animate-pulse"
            style={{ backgroundColor: colors.border, boxShadow: `0 0 8px ${colors.border}` }} />
        )}
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        className="!w-2 !h-2 !border-0 !opacity-0"
        style={{ background: colors.border }}
      />
    </motion.div>
  );
}

export const ConceptNode = memo(ConceptNodeComponent);
