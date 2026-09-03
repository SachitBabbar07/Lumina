"use client";

import { motion, AnimatePresence } from "framer-motion";
import { ClockCounterClockwise, X, ArrowRight } from "@phosphor-icons/react";

interface TopicHistoryProps {
  history: string[];
  isOpen: boolean;
  onToggle: () => void;
  onSelect: (topic: string) => void;
}

export function TopicHistory({ history, isOpen, onToggle, onSelect }: TopicHistoryProps) {
  if (history.length === 0) return null;

  return (
    <>
      {/* Toggle button */}
      <button
        onClick={onToggle}
        aria-label="Toggle history"
        className={`fixed bottom-6 right-6 z-30 w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 border shadow-lg ${
          isOpen
            ? "bg-sky-500 border-sky-400 text-black shadow-sky-500/20"
            : "border-white/[0.08] bg-[#0A0C12]/90 backdrop-blur-md text-zinc-400 hover:text-white hover:border-white/20"
        }`}
      >
        {isOpen ? (
          <X size={16} weight="bold" />
        ) : (
          <ClockCounterClockwise size={16} weight="bold" />
        )}
      </button>

      {/* History drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-20 right-6 z-30 w-64 rounded-xl overflow-hidden border border-white/[0.08] bg-[#0A0C12]/95 backdrop-blur-xl shadow-2xl"
          >
            <div className="p-3 border-b border-white/[0.06] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ClockCounterClockwise size={13} weight="bold" className="text-sky-400" />
                <span className="text-xs font-semibold text-zinc-300">
                  Recent Explorations
                </span>
              </div>
              <span className="text-[10px] font-mono text-zinc-500">
                {history.length}
              </span>
            </div>
            <div className="max-h-52 overflow-y-auto divide-y divide-white/[0.04]">
              {history.map((t, i) => (
                <button
                  key={`${t}-${i}`}
                  onClick={() => onSelect(t)}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 text-left hover:bg-white/[0.03] transition-colors group"
                >
                  <span className="text-xs text-zinc-300 group-hover:text-white truncate">
                    {t}
                  </span>
                  <ArrowRight
                    size={12}
                    weight="bold"
                    className="text-zinc-600 group-hover:text-sky-400 group-hover:translate-x-0.5 transition-all shrink-0 ml-2"
                  />
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
