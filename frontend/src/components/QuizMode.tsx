"use client";

import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { 
  X, 
  CheckCircle, 
  XCircle, 
  Trophy, 
  ArrowRight,
  ArrowCounterClockwise,
  Sparkle
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { QuizResponse } from "@/types";

interface QuizModeProps {
  quiz: QuizResponse;
  topic: string;
  onClose: () => void;
}

export function QuizMode({ quiz, topic, onClose }: QuizModeProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [hasAnswered, setHasAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const currentQuestion = quiz.questions[currentIndex];
  const totalQuestions = quiz.questions.length;

  const handleOptionClick = useCallback(
    (index: number) => {
      if (hasAnswered) return;
      setSelectedOption(index);
      setHasAnswered(true);
      if (index === currentQuestion.correct_index) {
        setScore((prev) => prev + 1);
      }
    },
    [hasAnswered, currentQuestion]
  );

  const handleNext = useCallback(() => {
    if (currentIndex + 1 >= totalQuestions) {
      setIsFinished(true);
    } else {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setHasAnswered(false);
    }
  }, [currentIndex, totalQuestions]);

  const handleRestart = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setHasAnswered(false);
    setScore(0);
    setIsFinished(false);
  };

  const getOptionClasses = (index: number) => {
    if (!hasAnswered) {
      return selectedOption === index
        ? "border-sky-500 bg-sky-500/10 text-white"
        : "border-white/[0.08] bg-[#0E1018] text-zinc-300 hover:border-white/20 hover:bg-white/[0.03]";
    }
    if (index === currentQuestion.correct_index) {
      return "border-emerald-500/60 bg-emerald-500/10 text-emerald-200";
    }
    if (index === selectedOption && index !== currentQuestion.correct_index) {
      return "border-rose-500/60 bg-rose-500/10 text-rose-200";
    }
    return "border-white/[0.04] bg-[#0E1018]/50 text-zinc-500 opacity-60";
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
    >
      <motion.div
        initial={{ scale: 0.96, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.96, opacity: 0 }}
        transition={{ type: "spring", stiffness: 320, damping: 28 }}
        className="w-full max-w-xl rounded-2xl p-6 sm:p-8 relative border border-white/[0.08] bg-[#0A0C12] shadow-2xl"
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-colors"
          aria-label="Close quiz"
        >
          <X size={18} weight="bold" />
        </button>

        {!isFinished ? (
          <div className="space-y-6">
            {/* Header & Progress */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-sky-400">
                    Relational Assessment
                  </span>
                  <span className="text-xs text-zinc-500">· {topic}</span>
                </div>
                <span className="text-xs font-mono text-zinc-400">
                  {currentIndex + 1} / {totalQuestions}
                </span>
              </div>
              <div className="w-full h-1 rounded-full bg-white/[0.06] overflow-hidden">
                <motion.div
                  className="h-full bg-sky-500 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${((currentIndex + 1) / totalQuestions) * 100}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            </div>

            {/* Question Text */}
            <div>
              <h3 className="text-base sm:text-lg font-semibold text-white leading-relaxed">
                {currentQuestion.question}
              </h3>
            </div>

            {/* Options list */}
            <div className="space-y-2.5">
              {currentQuestion.options.map((option, index) => (
                <button
                  key={index}
                  disabled={hasAnswered}
                  onClick={() => handleOptionClick(index)}
                  className={`w-full p-3.5 rounded-xl border text-left text-xs sm:text-sm font-medium transition-all duration-200 flex items-start gap-3 ${getOptionClasses(
                    index
                  )}`}
                >
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-white/10 bg-white/[0.02] text-[10px] font-mono">
                    {String.fromCharCode(65 + index)}
                  </span>
                  <span className="flex-1 leading-normal">{option}</span>
                  {hasAnswered && index === currentQuestion.correct_index && (
                    <CheckCircle size={18} weight="fill" className="text-emerald-400 shrink-0 mt-0.5" />
                  )}
                  {hasAnswered && index === selectedOption && index !== currentQuestion.correct_index && (
                    <XCircle size={18} weight="fill" className="text-rose-400 shrink-0 mt-0.5" />
                  )}
                </button>
              ))}
            </div>

            {/* Explanation box after answer */}
            {hasAnswered && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3.5 rounded-xl border border-white/[0.08] bg-[#0E1119] space-y-1"
              >
                <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-300">
                  <Sparkle size={13} weight="bold" className="text-sky-400" />
                  <span>Pedagogical Rationale</span>
                </div>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  {currentQuestion.explanation}
                </p>
              </motion.div>
            )}

            {/* Next button */}
            {hasAnswered && (
              <div className="flex justify-end pt-2">
                <Button
                  onClick={handleNext}
                  className="bg-sky-500 hover:bg-sky-400 text-black font-semibold text-xs h-9 px-4 rounded-lg"
                >
                  <span>{currentIndex + 1 >= totalQuestions ? "View Results" : "Next Question"}</span>
                  <ArrowRight size={13} weight="bold" className="ml-1.5" />
                </Button>
              </div>
            )}
          </div>
        ) : (
          /* Finished Screen */
          <div className="py-6 flex flex-col items-center text-center space-y-5">
            <div className="h-14 w-14 rounded-2xl border border-sky-500/20 bg-sky-500/10 flex items-center justify-center text-sky-400">
              <Trophy size={28} weight="bold" />
            </div>

            <div className="space-y-1">
              <h3 className="text-xl font-bold text-white tracking-tight">
                Assessment Complete
              </h3>
              <p className="text-xs text-zinc-400">
                You demonstrated understanding of concept relationships in <span className="text-zinc-200">{topic}</span>.
              </p>
            </div>

            <div className="rounded-xl border border-white/[0.08] bg-[#0E1018] p-4 w-full max-w-xs space-y-1">
              <span className="text-3xl font-extrabold text-sky-400 font-mono">
                {score} / {totalQuestions}
              </span>
              <p className="text-[11px] text-zinc-500 uppercase tracking-wider font-medium">
                {score === totalQuestions
                  ? "Mastery Achieved"
                  : score >= totalQuestions / 2
                  ? "Proficient Understanding"
                  : "Review Concepts Recommended"}
              </p>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleRestart}
                className="text-xs text-zinc-300 border-white/[0.1] bg-white/[0.02] hover:bg-white/[0.06]"
              >
                <ArrowCounterClockwise size={13} weight="bold" className="mr-1.5" />
                Retry Quiz
              </Button>
              <Button
                size="sm"
                onClick={onClose}
                className="bg-sky-500 hover:bg-sky-400 text-black text-xs font-semibold px-4"
              >
                Back to Knowledge Map
              </Button>
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
