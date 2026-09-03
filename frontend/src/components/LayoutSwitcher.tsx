"use client";

import { LayoutGrid, ArrowDown, ArrowRight, Hexagon } from "lucide-react";

export type LayoutDirection = "TB" | "LR" | "radial";

interface LayoutSwitcherProps {
  current: LayoutDirection;
  onChange: (dir: LayoutDirection) => void;
}

const OPTIONS: { value: LayoutDirection; label: string; Icon: React.ElementType }[] = [
  { value: "TB", label: "Vertical", Icon: ArrowDown },
  { value: "LR", label: "Horizontal", Icon: ArrowRight },
  { value: "radial", label: "Radial", Icon: Hexagon },
];

export function LayoutSwitcher({ current, onChange }: LayoutSwitcherProps) {
  return (
    <div
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1 p-1 rounded-lg"
      style={{
        backgroundColor: "rgba(17, 24, 39, 0.9)",
        backdropFilter: "blur(12px)",
        border: "1px solid #1F2937",
      }}
    >
      <div className="flex items-center gap-1 mr-1 px-2">
        <LayoutGrid size={12} className="text-gray-500" />
        <span className="text-[10px] text-gray-500 font-medium uppercase tracking-wider">Layout</span>
      </div>
      {OPTIONS.map(({ value, label, Icon }) => {
        const isActive = current === value;
        return (
          <button
            key={value}
            onClick={() => onChange(value)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-200"
            style={{
              backgroundColor: isActive ? "rgba(129, 140, 248, 0.15)" : "transparent",
              color: isActive ? "#818CF8" : "#6B7280",
            }}
          >
            <Icon size={12} />
            {label}
          </button>
        );
      })}
    </div>
  );
}
