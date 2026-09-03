"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { 
  X, 
  Lightbulb, 
  BookmarkSimple, 
  CircleNotch, 
  SpeakerHigh, 
  Square, 
  ShareNetwork,
  Check
} from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DifficultyToggle } from "./DifficultyToggle";
import { ConceptNode, ExplanationResponse, DifficultyLevel, CATEGORY_COLORS } from "@/types";
import { toast } from "sonner";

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
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const audioElementRef = useRef<HTMLAudioElement | null>(null);

  // Clean up speech or audio on unmount or node change
  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      if (audioElementRef.current) {
        audioElementRef.current.pause();
      }
    };
  }, [node.id, difficulty]);

  const handleToggleAudio = async () => {
    if (isPlayingAudio) {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      if (audioElementRef.current) {
        audioElementRef.current.pause();
      }
      setIsPlayingAudio(false);
      return;
    }

    if (!explanation?.explanation) return;

    try {
      setIsPlayingAudio(true);
      // Try browser speech synthesis for immediate, fluid voice playback
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(explanation.explanation);
        utterance.rate = 0.95;
        utterance.pitch = 1.0;
        utterance.onend = () => setIsPlayingAudio(false);
        utterance.onerror = () => setIsPlayingAudio(false);
        window.speechSynthesis.speak(utterance);
      } else {
        toast.info("Audio synthesis is not supported on this browser.");
        setIsPlayingAudio(false);
      }
    } catch {
      setIsPlayingAudio(false);
      toast.error("Unable to play narration audio.");
    }
  };

  const handleShare = async () => {
    if (!explanation) return;
    const shareText = `${node.label} (${difficulty.toUpperCase()} level)\n\n${explanation.explanation}`;
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareText);
        setIsCopied(true);
        toast.success("Explanation copied to clipboard");
        setTimeout(() => setIsCopied(false), 2000);
      }
    } catch {
      toast.error("Failed to copy explanation");
    }
  };

  return (
    <motion.aside
      key={`panel-${node.id}`}
      initial={{ x: 420, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 420, opacity: 0 }}
      transition={{ type: "spring", stiffness: 320, damping: 32 }}
      className="fixed right-0 top-14 bottom-0 w-full sm:w-[420px] z-40 overflow-y-auto bg-[#0A0C12]/95 backdrop-blur-xl border-l border-white/[0.08] shadow-2xl"
    >
      <div className="p-6 space-y-6">
        {/* Top bar with close and category accent */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className="text-[11px] font-medium tracking-wide uppercase px-2.5 py-0.5"
              style={{
                color: colors.text,
                borderColor: `${colors.border}40`,
                backgroundColor: colors.bg,
              }}
            >
              {colors.label}
            </Badge>
            <span className="text-[10px] font-mono text-zinc-500">{node.id}</span>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-colors"
            aria-label="Close panel"
          >
            <X size={16} weight="bold" />
          </button>
        </div>

        {/* Concept Title & Overview */}
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight mb-2">
            {node.label}
          </h2>
          <div className="rounded-lg p-3 border border-white/[0.06] bg-[#0E1018]">
            <p className="text-xs text-zinc-300 leading-relaxed">
              {node.description}
            </p>
          </div>
        </div>

        {/* Difficulty Level Selector */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
              Depth Calibration
            </span>
            <span className="text-[10px] text-zinc-500 font-mono">
              {difficulty.toUpperCase()}
            </span>
          </div>
          <DifficultyToggle current={difficulty} onChange={onChangeDifficulty} />
        </div>

        <div className="h-px bg-white/[0.06]" />

        {/* Loading state */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center gap-3 py-12">
            <CircleNotch size={24} className="text-sky-400 animate-spin" />
            <span className="text-xs text-zinc-400">Synthesizing pedagogical explanation...</span>
          </div>
        )}

        {/* Explanation Content */}
        {!isLoading && explanation && (
          <motion.div
            key={`${node.id}-${difficulty}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="space-y-5"
          >
            {/* Main Explanation */}
            <div>
              <span className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase block mb-2">
                Concept Synthesis
              </span>
              <p className="text-sm text-zinc-200 leading-relaxed whitespace-pre-line">
                {explanation.explanation}
              </p>
            </div>

            {/* Analogy Card */}
            {explanation.analogy && (
              <div className="rounded-xl p-3.5 border border-amber-500/20 bg-amber-500/[0.03] space-y-1.5">
                <div className="flex items-center gap-2 text-amber-400 text-xs font-semibold">
                  <Lightbulb size={15} weight="bold" />
                  <span>Relatable Analogy</span>
                </div>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  {explanation.analogy}
                </p>
              </div>
            )}

            {/* Concrete Example Card */}
            {explanation.example && (
              <div className="rounded-xl p-3.5 border border-sky-500/20 bg-sky-500/[0.03] space-y-1.5">
                <div className="flex items-center gap-2 text-sky-400 text-xs font-semibold">
                  <BookmarkSimple size={15} weight="bold" />
                  <span>Real-World Context</span>
                </div>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  {explanation.example}
                </p>
              </div>
            )}

            {/* Key Terms */}
            {explanation.key_terms && explanation.key_terms.length > 0 && (
              <div>
                <span className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase block mb-2">
                  Key Terminology
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {explanation.key_terms.map((term) => (
                    <span
                      key={term}
                      className="text-[11px] px-2.5 py-1 rounded-md text-zinc-300 bg-white/[0.03] border border-white/[0.08]"
                    >
                      {term}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Audio & Share Actions */}
            <div className="flex items-center gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleToggleAudio}
                className={`h-8 text-xs font-medium border-white/[0.1] ${
                  isPlayingAudio 
                    ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30" 
                    : "text-zinc-300 bg-white/[0.02] hover:bg-white/[0.06] hover:text-white"
                }`}
              >
                {isPlayingAudio ? (
                  <>
                    <Square size={13} weight="fill" className="mr-1.5 text-emerald-400" />
                    Stop Narration
                  </>
                ) : (
                  <>
                    <SpeakerHigh size={14} weight="bold" className="mr-1.5 text-sky-400" />
                    Listen
                  </>
                )}
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={handleShare}
                className="h-8 text-xs font-medium text-zinc-300 border-white/[0.1] bg-white/[0.02] hover:bg-white/[0.06] hover:text-white"
              >
                {isCopied ? (
                  <>
                    <Check size={13} weight="bold" className="mr-1.5 text-emerald-400" />
                    Copied
                  </>
                ) : (
                  <>
                    <ShareNetwork size={14} weight="bold" className="mr-1.5" />
                    Share
                  </>
                )}
              </Button>
            </div>
          </motion.div>
        )}

        {/* Keyboard shortcut hint */}
        <div className="pt-4 border-t border-white/[0.06] text-center">
          <p className="text-[10px] text-zinc-500">
            Press <kbd className="px-1.5 py-0.5 rounded bg-white/[0.06] text-zinc-400 font-mono text-[10px]">Esc</kbd> to close panel
          </p>
        </div>
      </div>
    </motion.aside>
  );
}
