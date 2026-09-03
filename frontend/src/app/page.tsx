"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { type Node, type Edge } from "@xyflow/react";
import { Toaster, toast } from "sonner";

import { HeroSection } from "@/components/HeroSection";
import { LoadingState } from "@/components/LoadingState";
import { Header } from "@/components/Header";
import { ConceptGraph } from "@/components/ConceptGraph";
import { NodeDetailPanel } from "@/components/NodeDetailPanel";
import { QuizMode } from "@/components/QuizMode";
import { GraphLegend } from "@/components/GraphLegend";
import { StatsBar } from "@/components/StatsBar";
import { LayoutSwitcher, LayoutDirection } from "@/components/LayoutSwitcher";
import { TopicHistory } from "@/components/TopicHistory";
import { ProgressTracker } from "@/components/ProgressTracker";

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

// Toggle this to false when backend is ready
const USE_MOCK = true;

export default function Home() {
  // ===== Core state =====
  const [appState, setAppState] = useState<AppState>("hero");
  const [topic, setTopic] = useState("");
  const [conceptMap, setConceptMap] = useState<ConceptMap | null>(null);
  const [graphNodes, setGraphNodes] = useState<Node[]>([]);
  const [graphEdges, setGraphEdges] = useState<Edge[]>([]);

  // ===== Detail panel state =====
  const [selectedNode, setSelectedNode] = useState<ConceptNode | null>(null);
  const [difficulty, setDifficulty] = useState<DifficultyLevel>("beginner");
  const [explanation, setExplanation] = useState<ExplanationResponse | null>(null);
  const [isExplaining, setIsExplaining] = useState(false);

  // ===== Quiz state =====
  const [quiz, setQuiz] = useState<QuizResponse | null>(null);
  const [isQuizLoading, setIsQuizLoading] = useState(false);

  // ===== Layout state =====
  const [layoutDirection, setLayoutDirection] = useState<LayoutDirection>("TB");

  // ===== Topic history =====
  const [topicHistory, setTopicHistory] = useState<string[]>([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  // ===== Stats bar visibility =====
  const [showStats, setShowStats] = useState(true);

  // ===== Explanation cache =====
  const explanationCache = useRef<Record<string, Record<string, ExplanationResponse>>>({});

  // ===== Keyboard shortcuts =====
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
      // Toggle stats with 'S' key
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

  // ===== Change layout =====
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

  // ===== Submit topic =====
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
          await new Promise((resolve) => setTimeout(resolve, 2500));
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

        // Add to history (avoid duplicates)
        setTopicHistory((prev) => {
          const filtered = prev.filter((t) => t.toLowerCase() !== newTopic.toLowerCase());
          return [newTopic, ...filtered].slice(0, 10);
        });

        toast.success(`Knowledge map for "${newTopic}" is ready!`, {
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

  // ===== Select node =====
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
          await new Promise((resolve) => setTimeout(resolve, 800));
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

  // ===== Change difficulty =====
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
          await new Promise((resolve) => setTimeout(resolve, 600));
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

  // ===== Start quiz =====
  const startQuiz = useCallback(async () => {
    if (!conceptMap) return;

    setIsQuizLoading(true);

    try {
      let quizData: QuizResponse;

      if (USE_MOCK) {
        await new Promise((resolve) => setTimeout(resolve, 1500));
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

  // ===== Close quiz =====
  const closeQuiz = useCallback(() => {
    setAppState("graph");
    setQuiz(null);
  }, []);

  // ===== Reset to hero =====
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

  // ===== Close panel =====
  const closePanel = useCallback(() => {
    setSelectedNode(null);
    setExplanation(null);
    setShowStats(true);
  }, []);

  return (
    <main
      className="relative w-full h-screen overflow-hidden"
      style={{ backgroundColor: "#0A0E1A" }}
    >
      {/* Toast notifications */}
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: "#1F2937",
            border: "1px solid #374151",
            color: "#F9FAFB",
            fontSize: "13px",
          },
        }}
      />

      <AnimatePresence mode="wait">
        {/* ===== HERO STATE ===== */}
        {appState === "hero" && (
          <motion.div
            key="hero"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <HeroSection onSubmit={submitTopic} />
          </motion.div>
        )}

        {/* ===== LOADING STATE ===== */}
        {appState === "loading" && (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <LoadingState />
          </motion.div>
        )}

        {/* ===== GRAPH & QUIZ STATE ===== */}
        {(appState === "graph" || appState === "quiz") && (
          <motion.div
            key="graph"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
            className="w-full h-full"
          >
            <Header
              topic={topic}
              onNewMap={resetToHero}
              onQuizMe={startQuiz}
              isQuizLoading={isQuizLoading}
            />

            {/* Graph canvas */}
            <div className="pt-14 w-full h-full">
              <ConceptGraph
                nodes={graphNodes}
                edges={graphEdges}
                onNodeClick={selectNode}
              />
            </div>

            {/* Stats Bar */}
            <AnimatePresence>
              {showStats && conceptMap && appState === "graph" && !selectedNode && (
                <StatsBar conceptMap={conceptMap} />
              )}
            </AnimatePresence>

            {/* Graph Legend */}
            <GraphLegend />

            {/* Progress Tracker */}
            {conceptMap && appState === "graph" && (
              <ProgressTracker nodes={conceptMap.nodes} />
            )}

            {/* Layout Switcher */}
            {appState === "graph" && (
              <LayoutSwitcher current={layoutDirection} onChange={changeLayout} />
            )}

            {/* Topic History */}
            <TopicHistory
              history={topicHistory}
              isOpen={isHistoryOpen}
              onToggle={() => setIsHistoryOpen((p) => !p)}
              onSelect={(t) => {
                setIsHistoryOpen(false);
                submitTopic(t);
              }}
            />

            {/* Detail Panel */}
            <AnimatePresence>
              {selectedNode && appState === "graph" && (
                <NodeDetailPanel
                  node={selectedNode}
                  explanation={explanation}
                  difficulty={difficulty}
                  onChangeDifficulty={changeDifficulty}
                  onClose={closePanel}
                  isLoading={isExplaining}
                />
              )}
            </AnimatePresence>

            {/* Quiz Overlay */}
            <AnimatePresence>
              {appState === "quiz" && quiz && (
                <QuizMode quiz={quiz} topic={topic} onClose={closeQuiz} />
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
