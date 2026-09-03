"use client";

import { motion, AnimatePresence } from "framer-motion";
import { History, X, Clock, ArrowRight } from "lucide-react";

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
        className="fixed bottom-6 right-6 z-30 w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200"
        style={{
          backgroundColor: isOpen ? "#818CF8" : "rgba(17, 24, 39, 0.9)",
          border: isOpen ? "1px solid #818CF8" : "1px solid #1F2937",
          backdropFilter: "blur(12px)",
        }}
      >
        {isOpen ? (
          <X size={16} className="text-white" />
        ) : (
          <History size={16} className="text-gray-400" />
        )}
      </button>

      {/* History panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-18 right-6 z-30 w-64 rounded-xl overflow-hidden"
            style={{
              backgroundColor: "rgba(17, 24, 39, 0.95)",
              backdropFilter: "blur(16px)",
              border: "1px solid #1F2937",
            }}
          >
            <div className="p-3 border-b border-gray-800">
              <div className="flex items-center gap-2">
                <Clock size={13} className="text-gray-500" />
                <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Recent Topics
                </span>
              </div>
            </div>
            <div className="max-h-48 overflow-y-auto">
              {history.map((topic, i) => (
                <button
                  key={`${topic}-${i}`}
                  onClick={() => onSelect(topic)}
                  className="w-full flex items-center justify-between px-3 py-2.5 text-left hover:bg-gray-800/50 transition-colors group"
                >
                  <span className="text-sm text-gray-300 truncate">{topic}</span>
                  <ArrowRight
                    size={13}
                    className="text-gray-600 group-hover:text-indigo-400 transition-colors shrink-0"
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
