// ===== Node Categories =====
export type CategoryType = "core" | "process" | "component" | "event" | "person" | "definition";

export const CATEGORY_COLORS: Record<CategoryType, { border: string; bg: string; text: string; label: string; icon: string }> = {
  core:       { border: "#38BDF8", bg: "rgba(56,189,248,0.08)",  text: "#38BDF8", label: "Core Concept", icon: "Target" },
  process:    { border: "#34D399", bg: "rgba(52,211,153,0.08)", text: "#34D399", label: "Process",      icon: "GitFork" },
  component:  { border: "#60A5FA", bg: "rgba(96,165,250,0.08)", text: "#60A5FA", label: "Component",    icon: "Cube" },
  event:      { border: "#F59E0B", bg: "rgba(245,158,11,0.08)",  text: "#F59E0B", label: "Event",        icon: "Clock" },
  person:     { border: "#FB7185", bg: "rgba(251,113,133,0.08)", text: "#FB7185", label: "Person",       icon: "User" },
  definition: { border: "#94A3B8", bg: "rgba(148,163,184,0.08)", text: "#94A3B8", label: "Definition",   icon: "BookBookmark" },
};

// ===== API Data Models =====
export interface ConceptNode {
  id: string;
  label: string;
  description: string;
  category: CategoryType;
}

export interface ConceptEdge {
  id: string;
  source: string;
  target: string;
  relationship: string;
}

export interface ConceptMap {
  topic: string;
  summary: string;
  nodes: ConceptNode[];
  edges: ConceptEdge[];
}

export interface ExplanationRequest {
  concept: string;
  topic_context: string;
  level: DifficultyLevel;
}

export interface ExplanationResponse {
  explanation: string;
  analogy: string | null;
  example: string | null;
  key_terms: string[];
}

export interface QuizRequest {
  topic: string;
  concepts: string[];
  num_questions: number;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correct_index: number;
  explanation: string;
}

export interface QuizResponse {
  questions: QuizQuestion[];
}

// ===== App State =====
export type AppState = "hero" | "loading" | "graph" | "quiz";
export type DifficultyLevel = "eli5" | "beginner" | "intermediate" | "advanced";

export const DIFFICULTY_LABELS: Record<DifficultyLevel, string> = {
  eli5: "ELI5",
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};
