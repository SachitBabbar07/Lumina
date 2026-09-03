"use client";

import { Sparkles, RotateCcw, BookCheck, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface HeaderProps {
  topic: string;
  onNewMap: () => void;
  onQuizMe?: () => void;
  isQuizLoading?: boolean;
}

export function Header({ topic, onNewMap, onQuizMe, isQuizLoading }: HeaderProps) {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-14 flex items-center justify-between px-6 glass border-b border-gray-800">
      {/* Left: Logo */}
      <div className="flex items-center gap-2.5">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{
            backgroundColor: "rgba(129, 140, 248, 0.1)",
            border: "1px solid rgba(129, 140, 248, 0.2)",
          }}
        >
          <Sparkles size={14} className="text-indigo-400" />
        </div>
        <span className="text-lg font-semibold text-indigo-400 tracking-tight">
          LUMINA
        </span>
      </div>

      {/* Center: Current topic */}
      <div className="absolute left-1/2 transform -translate-x-1/2 hidden sm:block">
        <div className="flex items-center gap-2 px-4 py-1.5 rounded-full" style={{ backgroundColor: "#1F2937" }}>
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-sm text-gray-400">
            Exploring: <span className="text-gray-200 font-medium">{topic}</span>
          </span>
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2">
        {onQuizMe && (
          <Button
            variant="outline"
            size="sm"
            onClick={onQuizMe}
            disabled={isQuizLoading}
            className="text-gray-300 border-gray-700 hover:bg-indigo-500/10 hover:text-indigo-400 hover:border-indigo-500/30 transition-all"
          >
            {isQuizLoading ? (
              <Loader2 size={14} className="mr-1.5 animate-spin" />
            ) : (
              <BookCheck size={14} className="mr-1.5" />
            )}
            {isQuizLoading ? "Loading..." : "Quiz Me"}
          </Button>
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={onNewMap}
          className="text-gray-400 hover:text-gray-200"
        >
          <RotateCcw size={14} className="mr-1.5" />
          New Map
        </Button>
      </div>
    </header>
  );
}
