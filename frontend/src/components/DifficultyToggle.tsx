"use client";

import { DifficultyLevel, DIFFICULTY_LABELS } from "@/types";

interface DifficultyToggleProps {
  current: DifficultyLevel;
  onChange: (level: DifficultyLevel) => void;
}

const LEVELS: DifficultyLevel[] = ["eli5", "beginner", "intermediate", "advanced"];

export function DifficultyToggle({ current, onChange }: DifficultyToggleProps) {
  return (
    <div
      className="flex rounded-lg p-1 gap-0.5"
      style={{ backgroundColor: "#1F2937" }}
    >
      {LEVELS.map((level) => {
        const isActive = level === current;
        return (
          <button
            key={level}
            onClick={() => onChange(level)}
            className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all duration-200 ${
              isActive
                ? "text-indigo-400"
                : "text-gray-400 hover:text-gray-300"
            }`}
            style={{
              backgroundColor: isActive ? "rgba(129, 140, 248, 0.15)" : "transparent",
            }}
          >
            {DIFFICULTY_LABELS[level]}
          </button>
        );
      })}
    </div>
  );
}
