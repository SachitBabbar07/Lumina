"use client";

import { ArrowCounterClockwise, Brain, CircleNotch } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";

interface HeaderProps {
  topic: string;
  onNewMap: () => void;
  onQuizMe?: () => void;
  isQuizLoading?: boolean;
}

export function Header({ topic, onNewMap, onQuizMe, isQuizLoading }: HeaderProps) {
  return (
    <header className="fixed top-14 left-0 right-0 z-40 h-12 flex items-center justify-between px-6 border-b border-white/[0.06] bg-[#08090C]/80 backdrop-blur-md">
      {/* Left: Topic context */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 px-3 py-1 rounded-full border border-white/[0.08] bg-white/[0.02]">
          <span className="h-1.5 w-1.5 rounded-full bg-sky-400 animate-pulse" />
          <span className="text-xs text-zinc-400">
            Topic: <span className="text-zinc-100 font-medium">{topic}</span>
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
            className="h-8 text-xs font-medium text-zinc-300 border-white/[0.1] bg-white/[0.02] hover:bg-sky-500/10 hover:text-sky-400 hover:border-sky-500/30 transition-all"
          >
            {isQuizLoading ? (
              <CircleNotch size={14} className="mr-1.5 animate-spin" />
            ) : (
              <Brain size={14} weight="bold" className="mr-1.5 text-sky-400" />
            )}
            {isQuizLoading ? "Generating Quiz..." : "Quiz Assessment"}
          </Button>
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={onNewMap}
          className="h-8 text-xs text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04]"
        >
          <ArrowCounterClockwise size={13} weight="bold" className="mr-1.5" />
          New Map
        </Button>
      </div>
    </header>
  );
}
