// ===== Node Categories =====
export type CategoryType = "core" | "process" | "component" | "event" | "person" | "definition";

export const CATEGORY_COLORS: Record<CategoryType, { border: string; bg: string; text: string; label: string; icon: string }> = {
  core:       { border: "#818CF8", bg: "rgba(129,140,248,0.1)", text: "#818CF8", label: "Core Concept", icon: "Brain" },
  process:    { border: "#34D399", bg: "rgba(52,211,153,0.1)",  text: "#34D399", label: "Process",      icon: "Workflow" },
  component:  { border: "#60A5FA", bg: "rgba(96,165,250,0.1)",  text: "#60A5FA", label: "Component",    icon: "Box" },
  event:      { border: "#FB923C", bg: "rgba(251,146,60,0.1)",  text: "#FB923C", label: "Event",        icon: "Calendar" },
  person:     { border: "#F472B6", bg: "rgba(244,114,182,0.1)", text: "#F472B6", label: "Person",       icon: "User" },
  definition: { border: "#A78BFA", bg: "rgba(167,139,250,0.1)", text: "#A78BFA", label: "Definition",   icon: "BookOpen" },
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
