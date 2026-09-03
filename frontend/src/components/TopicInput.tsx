"use client";

import { useState, useEffect, useCallback, FormEvent } from "react";
import { Search, FileText, ArrowRightLeft } from "lucide-react";

const EXAMPLE_TOPICS = [
  "Photosynthesis",
  "World War II",
  "Machine Learning",
  "Solar System",
  "DNA Replication",
  "Climate Change",
  "Quantum Physics",
];

type InputMode = "topic" | "paste";

interface TopicInputProps {
  size: "large" | "compact";
  onSubmit: (topic: string) => void;
  disabled?: boolean;
}

export function TopicInput({ size, onSubmit, disabled }: TopicInputProps) {
  const [value, setValue] = useState("");
  const [pasteText, setPasteText] = useState("");
  const [mode, setMode] = useState<InputMode>("topic");
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [isFocused, setIsFocused] = useState(false);

  // Cycle placeholder text for large input
  useEffect(() => {
    if (size !== "large" || mode !== "topic") return;
    const interval = setInterval(() => {
      setPlaceholderIndex((prev) => (prev + 1) % EXAMPLE_TOPICS.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [size, mode]);

  const handleSubmit = useCallback(
    (e: FormEvent) => {
      e.preventDefault();
      if (disabled) return;

      if (mode === "topic") {
        const trimmed = value.trim();
        if (trimmed) onSubmit(trimmed);
      } else {
        const trimmed = pasteText.trim();
        if (trimmed) onSubmit(trimmed.slice(0, 2000));
      }
    },
    [value, pasteText, mode, onSubmit, disabled]
  );

  const isLarge = size === "large";

  if (!isLarge) {
    // Compact mode - no paste option
    return (
      <form onSubmit={handleSubmit} className="w-full max-w-sm">
        <div
          className="relative flex items-center h-9 rounded-lg transition-all duration-200"
          style={{
            backgroundColor: "#1F2937",
            border: `1px solid ${isFocused ? "#818CF8" : "#374151"}`,
            boxShadow: isFocused ? "0 0 0 3px rgba(129, 140, 248, 0.1)" : "none",
          }}
        >
          <Search className="absolute left-3 text-gray-500" size={16} />
          <input
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder="Search a topic..."
            disabled={disabled}
            className="w-full h-full bg-transparent text-gray-50 placeholder:text-gray-500 outline-none pl-9 pr-3 text-sm"
          />
        </div>
      </form>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-xl">
      {/* Mode toggle */}
      <div className="flex items-center justify-center gap-2 mb-3">
        <button
          type="button"
          onClick={() => setMode("topic")}
          className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-all"
          style={{
            backgroundColor: mode === "topic" ? "rgba(129, 140, 248, 0.15)" : "transparent",
            color: mode === "topic" ? "#818CF8" : "#6B7280",
            border: mode === "topic" ? "1px solid rgba(129, 140, 248, 0.3)" : "1px solid transparent",
          }}
        >
          <Search size={12} />
          Topic
        </button>
        <ArrowRightLeft size={12} className="text-gray-600" />
        <button
          type="button"
          onClick={() => setMode("paste")}
          className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-all"
          style={{
            backgroundColor: mode === "paste" ? "rgba(129, 140, 248, 0.15)" : "transparent",
            color: mode === "paste" ? "#818CF8" : "#6B7280",
            border: mode === "paste" ? "1px solid rgba(129, 140, 248, 0.3)" : "1px solid transparent",
          }}
        >
          <FileText size={12} />
          Paste Text
        </button>
      </div>

      {mode === "topic" ? (
        <div
          className="relative flex items-center h-12 rounded-xl transition-all duration-200"
          style={{
            backgroundColor: "#111827",
            border: `1px solid ${isFocused ? "#818CF8" : "#374151"}`,
            boxShadow: isFocused ? "0 0 0 3px rgba(129, 140, 248, 0.1)" : "none",
          }}
        >
          <Search className="absolute left-4 text-gray-500" size={20} />
          <input
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder={`Explore: ${EXAMPLE_TOPICS[placeholderIndex]}...`}
            disabled={disabled}
            className="w-full h-full bg-transparent text-gray-50 placeholder:text-gray-500 outline-none pl-12 pr-4 text-base"
          />
        </div>
      ) : (
        <div className="relative">
          <textarea
            value={pasteText}
            onChange={(e) => setPasteText(e.target.value.slice(0, 2000))}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder="Paste a paragraph from your textbook, lecture notes, or any educational content..."
            disabled={disabled}
            rows={4}
            className="w-full rounded-xl p-4 text-sm text-gray-50 placeholder:text-gray-500 outline-none resize-none"
            style={{
              backgroundColor: "#111827",
              border: `1px solid ${isFocused ? "#818CF8" : "#374151"}`,
              boxShadow: isFocused ? "0 0 0 3px rgba(129, 140, 248, 0.1)" : "none",
            }}
          />
          <div className="flex items-center justify-between mt-2 px-1">
            <span className="text-[11px] text-gray-600">
              {pasteText.length}/2000 characters
            </span>
            <button
              type="submit"
              disabled={!pasteText.trim() || disabled}
              className="text-xs font-medium px-4 py-1.5 rounded-lg transition-all disabled:opacity-40"
              style={{
                backgroundColor: "rgba(129, 140, 248, 0.15)",
                color: "#818CF8",
                border: "1px solid rgba(129, 140, 248, 0.3)",
              }}
            >
              Generate Map →
            </button>
          </div>
        </div>
      )}
    </form>
  );
}
