"use client";

import { useState, useCallback, useRef, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { type Node, type Edge } from "@xyflow/react";
import { toast, Toaster } from "sonner";

import { Header } from "@/components/Header";
import { ConceptGraph } from "@/components/ConceptGraph";
import { NodeDetailPanel } from "@/components/NodeDetailPanel";
import { QuizMode } from "@/components/QuizMode";
import { GraphLegend } from "@/components/GraphLegend";
import { StatsBar } from "@/components/StatsBar";
import { LayoutSwitcher, LayoutDirection } from "@/components/LayoutSwitcher";
import { TopicHistory } from "@/components/TopicHistory";
import { ProgressTracker } from "@/components/ProgressTracker";
import { LoadingState } from "@/components/LoadingState";
import { TopicInput } from "@/components/TopicInput";

import { getLayoutedElements } from "@/lib/graph-layout";
import { MOCK_CONCEPT_MAP, MOCK_EXPLANATIONS, MOCK_QUIZ } from "@/lib/mock-data";

import {
  AppState,
  ConceptMap,
  ConceptNode,
  DifficultyLevel,
  ExplanationResponse,
  QuizResponse,
} from "@/types";
import { Sparkle, ArrowRight } from "@phosphor-icons/react";

const USE_MOCK = true;

function StudioInner() {
  const searchParams = useSearchParams();
  const initialTopic = searchParams.get("topic");

  // Core state
  const [appState, setAppState] = useState<AppState>("hero");
  const [topic, setTopic] = useState("");
  const [conceptMap, setConceptMap] = useState<ConceptMap | null>(null);
  const [graphNodes, setGraphNodes] = useState<Node[]>([]);
  const [graphEdges, setGraphEdges] = useState<Edge[]>([]);

  // Detail panel state
  const [selectedNode, setSelectedNode] = useState<ConceptNode | null>(null);
  const [difficulty, setDifficulty] = useState<DifficultyLevel>("beginner");
  const [explanation, setExplanation] = useState<ExplanationResponse | null>(null);
  const [isExplaining, setIsExplaining] = useState(false);

  // Quiz state
  const [quiz, setQuiz] = useState<QuizResponse | null>(null);
  const [isQuizLoading, setIsQuizLoading] = useState(false);

  // Layout state
  const [layoutDirection, setLayoutDirection] = useState<LayoutDirection>("TB");

  // Topic history
  const [topicHistory, setTopicHistory] = useState<string[]>([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  // Stats bar visibility
  const [showStats, setShowStats] = useState(true);

  // Explanation cache
  const explanationCache = useRef<Record<string, Record<string, ExplanationResponse>>>({});

  // Submit topic handler
  const submitTopic = useCallback(
    async (newTopic: string) => {
      setTopic(newTopic);
      setAppState("loading");
      setSelectedNode(null);
      setExplanation(null);
      setQuiz(null);
      setShowStats(true);
      setLayoutDirection("TB");
      explanationCache.current = {};

      try {
        let map: ConceptMap;

        if (USE_MOCK) {
          await new Promise((resolve) => setTimeout(resolve, 2000));
          map = { ...MOCK_CONCEPT_MAP, topic: newTopic };
        } else {
          const { extractConcepts } = await import("@/lib/api");
          map = await extractConcepts(newTopic);
        }

        setConceptMap(map);
        const { nodes, edges } = getLayoutedElements(map, "TB");
        setGraphNodes(nodes);
        setGraphEdges(edges);
        setAppState("graph");

        // Add to history
        setTopicHistory((prev) => {
          const filtered = prev.filter((t) => t.toLowerCase() !== newTopic.toLowerCase());
          return [newTopic, ...filtered].slice(0, 10);
        });

        toast.success(`Knowledge graph mapped for "${newTopic}"`, {
          description: `${map.nodes.length} concepts · ${map.edges.length} connections`,
          duration: 3000,
        });
      } catch (error) {
        console.error("Extraction failed:", error);
        toast.error("Failed to generate concept map. Please try again.", {
          duration: 5000,
        });
        setAppState("hero");
      }
    },
    []
  );

  // Trigger from URL if query param present
  useEffect(() => {
    if (initialTopic && appState === "hero" && !conceptMap) {
      submitTopic(initialTopic);
    }
  }, [initialTopic, submitTopic, appState, conceptMap]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (appState === "quiz") {
          setAppState("graph");
          setQuiz(null);
        } else if (selectedNode) {
          setSelectedNode(null);
          setExplanation(null);
        }
      }
      if (e.key === "s" && !e.ctrlKey && !e.metaKey && appState === "graph") {
        const active = document.activeElement;
        if (active?.tagName !== "INPUT" && active?.tagName !== "TEXTAREA") {
          setShowStats((prev) => !prev);
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [appState, selectedNode]);

  // Change layout direction
  const changeLayout = useCallback(
    (dir: LayoutDirection) => {
      setLayoutDirection(dir);
      if (conceptMap) {
        const { nodes, edges } = getLayoutedElements(conceptMap, dir);
        setGraphNodes(nodes);
        setGraphEdges(edges);
      }
    },
    [conceptMap]
  );

  // Select node
  const selectNode = useCallback(
    async (node: ConceptNode) => {
      if (selectedNode?.id === node.id) {
        setSelectedNode(null);
        setExplanation(null);
        return;
      }

      setSelectedNode(node);
      setIsExplaining(true);
      setShowStats(false);

      const cached = explanationCache.current[node.label]?.[difficulty];
      if (cached) {
        setExplanation(cached);
        setIsExplaining(false);
        return;
      }

      try {
        let response: ExplanationResponse;

        if (USE_MOCK) {
          await new Promise((resolve) => setTimeout(resolve, 600));
          response = MOCK_EXPLANATIONS[difficulty] || MOCK_EXPLANATIONS.beginner;
        } else {
          const { explainConcept } = await import("@/lib/api");
          response = await explainConcept({
            concept: node.label,
            topic_context: topic,
            level: difficulty,
          });
        }

        if (!explanationCache.current[node.label]) {
          explanationCache.current[node.label] = {};
        }
        explanationCache.current[node.label][difficulty] = response;
        setExplanation(response);
      } catch (error) {
        console.error("Explanation failed:", error);
        toast.error("Failed to load explanation. Try again.");
      } finally {
        setIsExplaining(false);
      }
    },
    [selectedNode, difficulty, topic]
  );

  // Change difficulty
  const changeDifficulty = useCallback(
    async (level: DifficultyLevel) => {
      setDifficulty(level);
      if (!selectedNode) return;

      const cached = explanationCache.current[selectedNode.label]?.[level];
      if (cached) {
        setExplanation(cached);
        return;
      }

      setIsExplaining(true);

      try {
        let response: ExplanationResponse;

        if (USE_MOCK) {
          await new Promise((resolve) => setTimeout(resolve, 500));
          response = MOCK_EXPLANATIONS[level] || MOCK_EXPLANATIONS.beginner;
        } else {
          const { explainConcept } = await import("@/lib/api");
          response = await explainConcept({
            concept: selectedNode.label,
            topic_context: topic,
            level,
          });
        }

        if (!explanationCache.current[selectedNode.label]) {
          explanationCache.current[selectedNode.label] = {};
        }
        explanationCache.current[selectedNode.label][level] = response;
        setExplanation(response);
      } catch (error) {
        console.error("Explanation failed:", error);
        toast.error("Failed to load explanation.");
      } finally {
        setIsExplaining(false);
      }
    },
    [selectedNode, topic]
  );

  // Start quiz
  const startQuiz = useCallback(async () => {
    if (!conceptMap) return;

    setIsQuizLoading(true);

    try {
      let quizData: QuizResponse;

      if (USE_MOCK) {
        await new Promise((resolve) => setTimeout(resolve, 1200));
        quizData = MOCK_QUIZ;
      } else {
        const { generateQuiz } = await import("@/lib/api");
        quizData = await generateQuiz({
          topic: conceptMap.topic,
          concepts: conceptMap.nodes.map((n) => n.label),
          num_questions: 4,
        });
      }

      setQuiz(quizData);
      setAppState("quiz");
      setSelectedNode(null);
      setExplanation(null);
      setShowStats(false);
    } catch (error) {
      console.error("Quiz generation failed:", error);
      toast.error("Failed to generate quiz. Please try again.");
    } finally {
      setIsQuizLoading(false);
    }
  }, [conceptMap]);

  // Close quiz
  const closeQuiz = useCallback(() => {
    setAppState("graph");
    setQuiz(null);
  }, []);

  // Reset to hero inside studio
  const resetToHero = useCallback(() => {
    setAppState("hero");
    setTopic("");
    setConceptMap(null);
    setGraphNodes([]);
    setGraphEdges([]);
    setSelectedNode(null);
    setExplanation(null);
    setQuiz(null);
    setShowStats(true);
    explanationCache.current = {};
  }, []);

  return (
    <div className="relative flex-1 w-full min-h-[calc(100vh-3.5rem)] flex flex-col bg-[#08090C]">
      <Toaster theme="dark" position="bottom-right" richColors />

      {/* STATE 1: Studio Hero / Empty Prompt Console */}
      {appState === "hero" && (
        <div className="flex-1 flex items-center justify-center ambient-glow px-4 py-16">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center text-center max-w-2xl w-full"
          >
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-sky-500/20 bg-sky-500/[0.05] px-3 py-1 text-xs font-medium text-sky-300">
              <Sparkle size={12} weight="fill" className="text-sky-400" />
              <span>Knowledge Studio Active</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mb-3">
              What domain will you deconstruct?
            </h1>
            <p className="text-xs sm:text-sm text-zinc-400 mb-8 max-w-md">
              Enter any topic, thesis, or concept to generate an explorable, multi-level directed knowledge graph.
            </p>

            <TopicInput size="large" onSubmit={submitTopic} />

            <div className="mt-8 flex flex-wrap justify-center gap-2">
              {["Neural Networks", "Cellular Respiration", "Game Theory", "Blockchain Consensus", "Thermodynamics"].map((sample) => (
                <button
                  key={sample}
                  onClick={() => submitTopic(sample)}
                  className="px-3 py-1 rounded-md text-xs font-medium text-zinc-400 border border-white/[0.08] bg-[#0E1018] hover:border-sky-500/30 hover:text-sky-300 transition-all"
                >
                  {sample}
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      )}

      {/* STATE 2: Loading State */}
      {appState === "loading" && <LoadingState />}

      {/* STATE 3 & 4: Graph Canvas & Quiz Mode */}
      {(appState === "graph" || appState === "quiz") && conceptMap && (
        <>
          {/* Header Bar */}
          <Header
            topic={topic}
            onNewMap={resetToHero}
            onQuizMe={startQuiz}
            isQuizLoading={isQuizLoading}
          />

          {/* Graph Canvas */}
          <div className="flex-1 w-full h-[calc(100vh-6.5rem)] pt-12 relative overflow-hidden">
            <ConceptGraph
              nodes={graphNodes}
              edges={graphEdges}
              onNodeClick={selectNode}
              selectedNodeId={selectedNode?.id || null}
            />

            {/* Semantic Classes Legend */}
            <GraphLegend />

            {/* Progress Checklist */}
            <ProgressTracker nodes={conceptMap.nodes} />

            {/* Top Stats Bar */}
            {showStats && <StatsBar conceptMap={conceptMap} />}

            {/* Layout Direction Switcher */}
            <LayoutSwitcher current={layoutDirection} onChange={changeLayout} />

            {/* Exploration History Drawer */}
            <TopicHistory
              history={topicHistory}
              isOpen={isHistoryOpen}
              onToggle={() => setIsHistoryOpen(!isHistoryOpen)}
              onSelect={(t) => submitTopic(t)}
            />

            {/* Detail slide-over panel */}
            <AnimatePresence>
              {selectedNode && (
                <NodeDetailPanel
                  node={selectedNode}
                  explanation={explanation}
                  difficulty={difficulty}
                  onChangeDifficulty={changeDifficulty}
                  onClose={() => {
                    setSelectedNode(null);
                    setExplanation(null);
                  }}
                  isLoading={isExplaining}
                />
              )}
            </AnimatePresence>

            {/* Quiz Modal */}
            <AnimatePresence>
              {appState === "quiz" && quiz && (
                <QuizMode quiz={quiz} topic={topic} onClose={closeQuiz} />
              )}
            </AnimatePresence>
          </div>
        </>
      )}
    </div>
  );
}

export default function StudioPage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <StudioInner />
    </Suspense>
  );
}
