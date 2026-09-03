"use client";

import { memo, useState } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { motion } from "framer-motion";
import { 
  Target, 
  GitFork, 
  Cube, 
  Clock, 
  User, 
  BookBookmark,
  IconProps
} from "@phosphor-icons/react";
import { ConceptNode as ConceptNodeType, CATEGORY_COLORS, CategoryType } from "@/types";

const CATEGORY_ICONS: Record<CategoryType, React.ComponentType<IconProps>> = {
  core: Target,
  process: GitFork,
  component: Cube,
  event: Clock,
  person: User,
  definition: BookBookmark,
};

function ConceptNodeComponent({ data, selected }: NodeProps) {
  const nodeData = data as unknown as ConceptNodeType;
  const colors = CATEGORY_COLORS[nodeData.category] || CATEGORY_COLORS.core;
  const Icon = CATEGORY_ICONS[nodeData.category] || Target;
  const [isHovered, setIsHovered] = useState(false);

  const isActive = selected || isHovered;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="relative group select-none"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!w-2 !h-2 !border-0 !opacity-0"
        style={{ background: colors.border }}
      />

      {/* Subtle glow behind card when active */}
      <div
        className="absolute -inset-0.5 rounded-xl transition-opacity duration-300 pointer-events-none"
        style={{
          background: `radial-gradient(circle, ${colors.border}25 0%, transparent 80%)`,
          opacity: isActive ? 1 : 0,
        }}
      />

      <div
        className="relative w-[210px] rounded-xl cursor-pointer transition-all duration-200 border"
        style={{
          backgroundColor: isActive ? "#11131C" : "#0D0E15",
          borderColor: isActive ? colors.border : "rgba(255, 255, 255, 0.08)",
          boxShadow: isActive
            ? `0 0 20px ${colors.border}15, 0 4px 16px rgba(0,0,0,0.4)`
            : "0 2px 8px rgba(0,0,0,0.3)",
          transform: isHovered ? "translateY(-1px)" : "none",
        }}
      >
        <div className="p-3">
          {/* Category icon + badge row */}
          <div className="flex items-center justify-between gap-1.5 mb-2">
            <div className="flex items-center gap-1.5">
              <div
                className="w-4 h-4 rounded flex items-center justify-center shrink-0"
                style={{ backgroundColor: colors.bg }}
              >
                <Icon size={11} color={colors.text} weight="bold" />
              </div>
              <span
                className="text-[10px] font-medium tracking-wide uppercase"
                style={{ color: colors.text }}
              >
                {colors.label}
              </span>
            </div>
            <span className="text-[9px] font-mono text-zinc-600">
              {nodeData.id}
            </span>
          </div>

          {/* Concept label */}
          <h3 className="text-xs font-semibold text-zinc-100 leading-snug mb-1 tracking-tight">
            {nodeData.label}
          </h3>

          {/* Description */}
          <p className="text-[11px] text-zinc-400 leading-relaxed line-clamp-2">
            {nodeData.description}
          </p>
        </div>

        {/* Top subtle category accent bar */}
        <div 
          className="absolute top-0 left-3 right-3 h-[1.5px] rounded-full opacity-70"
          style={{ backgroundColor: colors.border }}
        />

        {/* Selected dot indicator */}
        {selected && (
          <div
            className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full ring-2 ring-[#08090C]"
            style={{ backgroundColor: colors.border }}
          />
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
