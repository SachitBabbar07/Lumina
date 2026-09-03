"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, CheckCircle2, XCircle, Trophy, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { QuizQuestion as QuizQuestionType, QuizResponse } from "@/types";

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

  const getOptionStyle = (index: number) => {
    if (!hasAnswered) {
      return {
        bg: selectedOption === index ? "rgba(129, 140, 248, 0.1)" : "#1F2937",
        border: selectedOption === index ? "#818CF8" : "#374151",
      };
    }
    if (index === currentQuestion.correct_index) {
      return { bg: "rgba(52, 211, 153, 0.1)", border: "#34D399" };
    }
    if (index === selectedOption && index !== currentQuestion.correct_index) {
      return { bg: "rgba(248, 113, 113, 0.1)", border: "#F87171" };
    }
    return { bg: "#1F2937", border: "#374151" };
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0, 0, 0, 0.6)" }}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
        className="w-full max-w-xl rounded-2xl p-8 relative"
        style={{ backgroundColor: "#111827", border: "1px solid #1F2937" }}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-gray-400 hover:text-gray-200 hover:bg-gray-800 transition-colors"
        >
          <X size={18} />
        </button>

        {!isFinished ? (
          <>
            {/* Header */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-lg font-semibold text-gray-50">Quiz Mode</h2>
                <span className="text-sm text-gray-400">
                  {currentIndex + 1} / {totalQuestions}
                </span>
              </div>
              {/* Progress bar */}
              <div className="w-full h-1.5 rounded-full" style={{ backgroundColor: "#1F2937" }}>
                <motion.div
                  className="h-full rounded-full"
                  style={{ backgroundColor: "#818CF8" }}
                  initial={{ width: 0 }}
                  animate={{
                    width: `${((currentIndex + (hasAnswered ? 1 : 0)) / totalQuestions) * 100}%`,
                  }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            </div>

            {/* Question */}
            <AnimatePresence mode="wait">
              <motion.div
                key={currentIndex}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                <p className="text-base font-medium text-gray-100 mb-5 leading-relaxed">
                  {currentQuestion.question}
                </p>

                {/* Options */}
                <div className="space-y-2.5">
                  {currentQuestion.options.map((option, index) => {
                    const style = getOptionStyle(index);
                    return (
                      <button
                        key={index}
                        onClick={() => handleOptionClick(index)}
                        disabled={hasAnswered}
                        className="w-full text-left p-4 rounded-lg transition-all duration-150 flex items-center gap-3"
                        style={{
                          backgroundColor: style.bg,
                          border: `1px solid ${style.border}`,
                          cursor: hasAnswered ? "default" : "pointer",
                        }}
                      >
                        {/* Option letter */}
                        <span
                          className="w-7 h-7 rounded-md flex items-center justify-center text-sm font-medium shrink-0"
                          style={{
                            backgroundColor: "rgba(75, 85, 99, 0.3)",
                            color: "#9CA3AF",
                          }}
                        >
                          {String.fromCharCode(65 + index)}
                        </span>
                        <span className="text-sm text-gray-200 flex-1">{option}</span>
                        {/* Result icons */}
                        {hasAnswered && index === currentQuestion.correct_index && (
                          <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
                        )}
                        {hasAnswered &&
                          index === selectedOption &&
                          index !== currentQuestion.correct_index && (
                            <XCircle size={18} className="text-red-400 shrink-0" />
                          )}
                      </button>
                    );
                  })}
                </div>

                {/* Explanation after answering */}
                {hasAnswered && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-4 p-4 rounded-lg"
                    style={{
                      backgroundColor: "rgba(31, 41, 55, 0.5)",
                      border: "1px solid #374151",
                    }}
                  >
                    <p className="text-sm text-gray-300 leading-relaxed">
                      {currentQuestion.explanation}
                    </p>
                  </motion.div>
                )}

                {/* Next button */}
                {hasAnswered && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="mt-5 flex justify-end"
                  >
                    <Button
                      onClick={handleNext}
                      className="bg-indigo-500 hover:bg-indigo-600 text-white"
                    >
                      {currentIndex + 1 >= totalQuestions ? "See Results" : "Next"}
                      <ArrowRight size={16} className="ml-1.5" />
                    </Button>
                  </motion.div>
                )}
              </motion.div>
            </AnimatePresence>
          </>
        ) : (
          /* ===== Results Screen ===== */
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-4"
          >
            <Trophy size={48} className="text-amber-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-50 mb-2">Quiz Complete!</h2>
            <p className="text-gray-400 mb-6">
              Topic: <span className="text-gray-200">{topic}</span>
            </p>

            {/* Score display */}
            <div
              className="inline-flex items-center gap-3 px-6 py-4 rounded-xl mb-6"
              style={{ backgroundColor: "#1F2937" }}
            >
              <span className="text-4xl font-bold text-indigo-400">{score}</span>
              <span className="text-gray-500 text-lg">/</span>
              <span className="text-4xl font-bold text-gray-400">{totalQuestions}</span>
            </div>

            <p className="text-gray-400 mb-6">
              {score === totalQuestions
                ? "🎉 Perfect score! You've mastered this topic!"
                : score >= totalQuestions * 0.75
                ? "👏 Great job! You have a solid understanding."
                : score >= totalQuestions * 0.5
                ? "📚 Good effort! Review the concepts you missed."
                : "💪 Keep studying! Click the nodes to review explanations."}
            </p>

            <div className="flex gap-3 justify-center">
              <Button
                variant="outline"
                onClick={onClose}
                className="border-gray-700 text-gray-300 hover:bg-gray-800"
              >
                Back to Map
              </Button>
            </div>
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  );
}
