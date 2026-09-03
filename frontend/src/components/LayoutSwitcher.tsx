"use client";

import { Rows, Columns, CircleDashed, SquaresFour } from "@phosphor-icons/react";

export type LayoutDirection = "TB" | "LR" | "radial";

interface LayoutSwitcherProps {
  current: LayoutDirection;
  onChange: (dir: LayoutDirection) => void;
}

const OPTIONS: { value: LayoutDirection; label: string; icon: React.ElementType }[] = [
  { value: "TB", label: "Hierarchical", icon: Rows },
  { value: "LR", label: "Horizontal", icon: Columns },
  { value: "radial", label: "Radial", icon: CircleDashed },
];

export function LayoutSwitcher({ current, onChange }: LayoutSwitcherProps) {
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1 p-1 rounded-xl border border-white/[0.08] bg-[#0A0C12]/90 backdrop-blur-xl shadow-xl">
      <div className="flex items-center gap-1.5 mr-1 pl-2.5 pr-1">
        <SquaresFour size={13} weight="bold" className="text-zinc-500" />
        <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider">Topology</span>
      </div>
      {OPTIONS.map(({ value, label, icon: Icon }) => {
        const isActive = current === value;
        return (
          <button
            key={value}
            onClick={() => onChange(value)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
              isActive
                ? "bg-sky-500/15 text-sky-300 border border-sky-500/30 shadow-sm"
                : "text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04] border border-transparent"
            }`}
          >
            <Icon size={13} weight={isActive ? "bold" : "regular"} />
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}
