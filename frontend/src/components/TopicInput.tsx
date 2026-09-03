"use client";

import { useState, useEffect, useCallback, FormEvent } from "react";
import { MagnifyingGlass, Article, ArrowRight } from "@phosphor-icons/react";

const EXAMPLE_TOPICS = [
  "Quantum Computing",
  "CRISPR Cas9 Gene Editing",
  "Neural Attention Mechanisms",
  "Plate Tectonics & Continental Drift",
  "Photosynthesis & Calvin Cycle",
  "General Relativity & Spacetime",
  "Monetary Policy & Central Banking",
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

  useEffect(() => {
    if (size !== "large" || mode !== "topic") return;
    const interval = setInterval(() => {
      setPlaceholderIndex((prev) => (prev + 1) % EXAMPLE_TOPICS.length);
    }, 3400);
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
    return (
      <form onSubmit={handleSubmit} className="w-full max-w-sm">
        <div
          className={`relative flex items-center h-9 rounded-lg border transition-all duration-200 bg-[#0D0E15] ${
            isFocused
              ? "border-white/30 shadow-[0_0_15px_rgba(255,255,255,0.05)]"
              : "border-white/[0.08]"
          }`}
        >
          <MagnifyingGlass className="absolute left-3 text-zinc-500" size={15} weight="bold" />
          <input
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder="Search any concept..."
            disabled={disabled}
            className="w-full h-full bg-transparent text-zinc-100 placeholder:text-zinc-600 outline-none pl-9 pr-3 text-xs"
          />
        </div>
      </form>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-2xl">
      {/* Mode toggle */}
      <div className="flex items-center justify-center gap-1.5 mb-3.5">
        <button
          type="button"
          onClick={() => setMode("topic")}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-all ${
            mode === "topic"
              ? "bg-white/[0.08] text-white border border-white/20 shadow-sm"
              : "text-zinc-500 hover:text-zinc-300 border border-transparent"
          }`}
        >
          <MagnifyingGlass size={12} weight="bold" />
          <span>Topic Query</span>
        </button>
        <button
          type="button"
          onClick={() => setMode("paste")}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-all ${
            mode === "paste"
              ? "bg-white/[0.08] text-white border border-white/20 shadow-sm"
              : "text-zinc-500 hover:text-zinc-300 border border-transparent"
          }`}
        >
          <Article size={12} weight="bold" />
          <span>Paste Notes / Excerpt</span>
        </button>
      </div>

      {mode === "topic" ? (
        <div
          className={`relative flex items-center h-13 sm:h-14 rounded-2xl border transition-all duration-200 bg-[#0E1018]/90 backdrop-blur-xl px-4 ${
            isFocused
              ? "border-white/30 ring-1 ring-white/10 shadow-[0_0_30px_rgba(255,255,255,0.05)]"
              : "border-white/[0.1] hover:border-white/[0.18]"
          }`}
        >
          <MagnifyingGlass className="text-zinc-400 mr-3 shrink-0" size={18} weight="bold" />
          <input
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder={`e.g. "${EXAMPLE_TOPICS[placeholderIndex]}"`}
            disabled={disabled}
            className="w-full h-full bg-transparent text-zinc-100 placeholder:text-zinc-500 outline-none text-sm sm:text-base font-normal"
          />
          <button
            type="submit"
            disabled={disabled || !value.trim()}
            className="flex items-center gap-2 rounded-xl bg-white hover:bg-zinc-200 disabled:opacity-30 disabled:hover:bg-white text-zinc-950 px-4 py-2 text-xs font-semibold tracking-tight transition-all shrink-0 shadow-sm"
          >
            <span>Generate Map</span>
            <ArrowRight size={13} weight="bold" />
          </button>
        </div>
      ) : (
        <div
          className={`relative rounded-2xl border transition-all duration-200 bg-[#0E1018]/90 backdrop-blur-xl p-4 ${
            isFocused
              ? "border-white/30 ring-1 ring-white/10 shadow-[0_0_30px_rgba(255,255,255,0.05)]"
              : "border-white/[0.1] hover:border-white/[0.18]"
          }`}
        >
          <textarea
            value={pasteText}
            onChange={(e) => setPasteText(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder="Paste syllabus, textbook excerpt, paper abstract, or lecture notes..."
            rows={4}
            disabled={disabled}
            className="w-full bg-transparent text-zinc-100 placeholder:text-zinc-500 outline-none text-xs sm:text-sm leading-relaxed resize-none"
          />
          <div className="flex items-center justify-between border-t border-white/[0.06] pt-3 mt-2">
            <span className="text-[11px] text-zinc-500 font-mono">
              {pasteText.length} / 2000 characters
            </span>
            <button
              type="submit"
              disabled={disabled || !pasteText.trim()}
              className="flex items-center gap-2 rounded-xl bg-white hover:bg-zinc-200 disabled:opacity-30 text-zinc-950 px-4 py-2 text-xs font-semibold tracking-tight transition-all"
            >
              <span>Extract Concepts</span>
              <ArrowRight size={13} weight="bold" />
            </button>
          </div>
        </div>
      )}
    </form>
  );
}
