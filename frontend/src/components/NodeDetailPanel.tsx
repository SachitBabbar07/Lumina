"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Lightbulb, Pin, Loader2, Volume2, Share2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DifficultyToggle } from "./DifficultyToggle";
import { ConceptNode, ExplanationResponse, DifficultyLevel, CATEGORY_COLORS } from "@/types";

interface NodeDetailPanelProps {
  node: ConceptNode;
  explanation: ExplanationResponse | null;
  difficulty: DifficultyLevel;
  onChangeDifficulty: (level: DifficultyLevel) => void;
  onClose: () => void;
  isLoading: boolean;
}

export function NodeDetailPanel({
  node,
  explanation,
  difficulty,
  onChangeDifficulty,
  onClose,
  isLoading,
}: NodeDetailPanelProps) {
  const colors = CATEGORY_COLORS[node.category];

  return (
    <motion.div
      key={`panel-${node.id}`}
      initial={{ x: 400, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 400, opacity: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="fixed right-0 top-14 bottom-0 w-[400px] z-40 overflow-y-auto glass glow-shadow border-l border-gray-800"
    >
      <div className="p-6">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-gray-400 hover:text-gray-200 hover:bg-gray-800 transition-colors"
        >
          <X size={18} />
        </button>

        {/* Colored top accent bar */}
        <div
          className="absolute top-0 left-0 right-0 h-0.5"
          style={{ backgroundColor: colors.border }}
        />

        {/* Concept name */}
        <h2 className="text-xl font-semibold text-gray-50 pr-8 mb-3">
          {node.label}
        </h2>

        {/* Category badge + node ID */}
        <div className="flex items-center gap-2 mb-4">
          <Badge
            variant="outline"
            className="text-xs font-medium"
            style={{
              color: colors.text,
              borderColor: `${colors.border}40`,
              backgroundColor: colors.bg,
            }}
          >
            {colors.label}
          </Badge>
          <span className="text-[10px] text-gray-600">{node.id}</span>
        </div>

        {/* Description card */}
        <div
          className="rounded-lg p-3 mb-5"
          style={{ backgroundColor: "#1F2937", border: "1px solid #374151" }}
        >
          <p className="text-sm text-gray-300 leading-relaxed">{node.description}</p>
        </div>

        {/* Difficulty toggle */}
        <div className="mb-5">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">
            Explanation Level
          </p>
          <DifficultyToggle current={difficulty} onChange={onChangeDifficulty} />
        </div>

        {/* Divider */}
        <div className="h-px bg-gray-800 mb-5" />

        {/* Loading state */}
        {isLoading && (
          <div className="flex flex-col items-center gap-3 py-12">
            <Loader2 size={22} className="text-indigo-400 animate-spin" />
            <span className="text-sm text-gray-400">Generating explanation...</span>
            <div className="flex gap-1 mt-1">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce"
                  style={{ animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </div>
          </div>
        )}

        {/* Explanation content */}
        {!isLoading && explanation && (
          <motion.div
            key={`${node.id}-${difficulty}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="space-y-4"
          >
            {/* Main explanation */}
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">
                Explanation
              </p>
              <p className="text-[15px] text-gray-200 leading-[1.7]">
                {explanation.explanation}
              </p>
            </div>

            {/* Analogy box */}
            {explanation.analogy && (
              <div
                className="rounded-xl p-4 flex gap-3"
                style={{
                  background: "linear-gradient(135deg, rgba(251, 191, 36, 0.05) 0%, rgba(245, 158, 11, 0.02) 100%)",
                  border: "1px solid rgba(251, 191, 36, 0.15)",
                }}
              >
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                  style={{ backgroundColor: "rgba(251, 191, 36, 0.1)" }}
                >
                  <Lightbulb size={16} className="text-amber-400" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-amber-400 mb-1">Analogy</p>
                  <p className="text-sm text-gray-300 leading-relaxed">{explanation.analogy}</p>
                </div>
              </div>
            )}

            {/* Example box */}
            {explanation.example && (
              <div
                className="rounded-xl p-4 flex gap-3"
                style={{
                  background: "linear-gradient(135deg, rgba(96, 165, 250, 0.05) 0%, rgba(59, 130, 246, 0.02) 100%)",
                  border: "1px solid rgba(96, 165, 250, 0.15)",
                }}
              >
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                  style={{ backgroundColor: "rgba(96, 165, 250, 0.1)" }}
                >
                  <Pin size={16} className="text-blue-400" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-blue-400 mb-1">Example</p>
                  <p className="text-sm text-gray-300 leading-relaxed">{explanation.example}</p>
                </div>
              </div>
            )}

            {/* Key terms */}
            {explanation.key_terms && explanation.key_terms.length > 0 && (
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">
                  Key Terms
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {explanation.key_terms.map((term) => (
                    <span
                      key={term}
                      className="text-xs px-3 py-1.5 rounded-full text-gray-300 font-medium"
                      style={{
                        backgroundColor: "#1F2937",
                        border: "1px solid #374151",
                      }}
                    >
                      {term}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Action buttons */}
            <div className="flex gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                className="text-gray-400 border-gray-700 hover:bg-gray-800 hover:text-gray-200 text-xs"
              >
                <Volume2 size={13} className="mr-1.5" />
                Listen
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="text-gray-400 border-gray-700 hover:bg-gray-800 hover:text-gray-200 text-xs"
              >
                <Share2 size={13} className="mr-1.5" />
                Share
              </Button>
            </div>
          </motion.div>
        )}

        {/* Keyboard shortcut hint */}
        <div className="mt-8 pt-4 border-t border-gray-800">
          <p className="text-[10px] text-gray-600 text-center">
            Press <kbd className="px-1.5 py-0.5 rounded bg-gray-800 text-gray-400 font-mono text-[10px]">Esc</kbd> to close
          </p>
        </div>
      </div>
    </motion.div>
  );
}
