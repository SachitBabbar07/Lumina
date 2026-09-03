"use client";

import { DifficultyLevel, DIFFICULTY_LABELS } from "@/types";

interface DifficultyToggleProps {
  current: DifficultyLevel;
  onChange: (level: DifficultyLevel) => void;
}

const LEVELS: DifficultyLevel[] = ["eli5", "beginner", "intermediate", "advanced"];

export function DifficultyToggle({ current, onChange }: DifficultyToggleProps) {
  return (
    <div className="flex rounded-lg p-1 gap-1 border border-white/[0.08] bg-[#0D0E15]">
      {LEVELS.map((level) => {
        const isActive = level === current;
        return (
          <button
            key={level}
            onClick={() => onChange(level)}
            className={`flex-1 py-1.5 px-2 text-xs font-medium rounded-md transition-all duration-200 ${
              isActive
                ? "bg-sky-500/15 text-sky-300 border border-sky-500/30 shadow-sm"
                : "text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.03] border border-transparent"
            }`}
          >
            {DIFFICULTY_LABELS[level]}
          </button>
        );
      })}
    </div>
  );
}
