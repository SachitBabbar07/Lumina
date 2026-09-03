import { ConceptMap, ExplanationRequest, ExplanationResponse, QuizRequest, QuizResponse } from "@/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export async function extractConcepts(topic: string): Promise<ConceptMap> {
  const res = await fetch(`${API_URL}/api/extract`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ topic }),
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: "Extraction failed" }));
    throw new Error(error.detail || `Extraction failed: ${res.status}`);
  }
  return res.json();
}

export async function explainConcept(req: ExplanationRequest): Promise<ExplanationResponse> {
  const res = await fetch(`${API_URL}/api/explain`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(req),
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: "Explanation failed" }));
    throw new Error(error.detail || `Explanation failed: ${res.status}`);
  }
  return res.json();
}

export async function generateQuiz(req: QuizRequest): Promise<QuizResponse> {
  const res = await fetch(`${API_URL}/api/quiz`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(req),
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: "Quiz generation failed" }));
    throw new Error(error.detail || `Quiz generation failed: ${res.status}`);
  }
  return res.json();
}

export async function narrateText(text: string): Promise<Blob> {
  const res = await fetch(`${API_URL}/api/narrate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });
  if (!res.ok) {
    throw new Error(`Narration failed: ${res.status}`);
  }
  return res.blob();
}
