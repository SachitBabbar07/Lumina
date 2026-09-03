import Link from "next/link";
import { 
  Article, 
  ArrowRight, 
  Cpu, 
  TreeStructure, 
  Sliders, 
  Brain, 
  Waveform,
  CheckCircle,
  Code
} from "@phosphor-icons/react/dist/ssr";

const PIPELINE_STEPS = [
  {
    step: "01",
    title: "Domain Ingestion & Semantic Deconstruction",
    sub: "LLM Structured Concept Extraction",
    description: "The user submits a topic or raw text excerpt. The backend constructs a structured prompt commanding the language model to decompose the domain into 8 to 15 discrete conceptual primitives, ensuring the root concept serves as node_1 and all subsequent nodes have assigned semantic categories.",
    specs: [
      "Node schema validation with strict Pydantic models",
      "Categorization into core, process, component, event, person, or definition",
      "Zero orphan nodes: every concept must possess at least one directed edge",
      "Directed edge labels capturing exact relational verbs (e.g. 'fuels', 'inhibits', 'catalyzes')",
    ],
  },
  {
    step: "02",
    title: "Topological Graph Layout Computation",
    sub: "Dagre DAG Geometric Placement",
    description: "Before rendering, the graph's nodes and edges are fed into the Dagre layout engine. Dagre applies Sugiyama's framework to assign rank, layer, and coordinates (x, y), minimizing edge crossings and computing optimal vertical, horizontal, or radial spacing.",
    specs: [
      "Automatic rankdir calculation ('TB' vertical vs 'LR' horizontal)",
      "Radial projection: trigonometric transformation around the core node",
      "Fixed 200×80px node bounding boxes with calibrated margin offsets",
      "React Flow hydration with custom animated edges and hover handles",
    ],
  },
  {
    step: "03",
    title: "Adaptive Depth Calibration Engine",
    sub: "Four-Tier Multi-Level Prompting",
    description: "When a user selects a node, LUMINA requests or retrieves a cached adaptive explanation calibrated to the requested depth. Each level uses targeted prompt instructions ensuring tone, vocabulary, and analogies align with learner readiness.",
    specs: [
      "ELI5: Simple vocabulary, fun relatable analogies, short conversational sentences",
      "Beginner: Foundational definitions, everyday analogies, encouraging tone",
      "Intermediate: Mechanistic explanations, systems thinking, edge cases",
      "Advanced: Rigorous academic depth, theoretical trade-offs, formal terminology",
    ],
  },
  {
    step: "04",
    title: "Relational Active Recall Generation",
    sub: "Systemic Interaction Testing",
    description: "To prevent passive recognition and promote genuine mental model consolidation, LUMINA creates 4 to 5 multiple-choice questions specifically designed to test how concepts depend on and influence one another.",
    specs: [
      "Dependency and causal questions rather than rote definitions",
      "Exactly 4 choices with 1 correct index and 3 plausible domain distractors",
      "Detailed pedagogical explanations provided immediately upon answering",
      "Real-time score calculation and concept mastery tracking",
    ],
  },
  {
    step: "05",
    title: "Multi-Modal Audio Streaming",
    sub: "Neural Voice & Client Fallback",
    description: "The synthesized explanation is converted into natural speech. The backend streams MP3 audio via ElevenLabs, while the frontend includes an instant Web Speech API fallback for zero-latency, offline-capable narration.",
    specs: [
      "ElevenLabs audio stream with 'audio/mpeg' response type",
      "Browser window.speechSynthesis fallback for zero-downtime reliability",
      "Play/Stop state management with auto-cleanup on node changes",
      "Accessible playback controls integrated into node detail drawer",
    ],
  },
];

export default function HowItWorksPage() {
  return (
    <div className="flex-1 w-full bg-[#08090C] text-zinc-100 selection:bg-sky-500/20 selection:text-sky-300">
      {/* Hero */}
      <section className="relative pt-20 pb-12 border-b border-white/[0.06] ambient-glow">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-sky-500/20 bg-sky-500/[0.06] px-3.5 py-1 text-xs font-medium text-sky-300 mb-4">
            <Cpu size={13} className="text-sky-400" />
            <span>Under the Hood</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight mb-4">
            The LUMINA Pipeline Architecture
          </h1>
          <p className="text-xs sm:text-base text-zinc-400 max-w-xl mx-auto leading-relaxed">
            From raw input topic to interactive directed knowledge graph, adaptive deep-dive, and assessment in 5 precise stages.
          </p>
        </div>
      </section>

      {/* Pipeline Steps */}
      <section className="py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-12">
          {PIPELINE_STEPS.map((s, index) => (
            <div
              key={s.step}
              className="rounded-2xl border border-white/[0.08] bg-[#0A0C12] p-6 sm:p-8 space-y-6 hover:border-white/20 transition-all"
            >
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/[0.06] pb-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-sky-500/30 bg-sky-500/10 font-mono text-xs font-bold text-sky-400">
                    {s.step}
                  </span>
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
                      {s.title}
                    </h3>
                    <span className="text-[11px] font-mono text-sky-400">
                      {s.sub}
                    </span>
                  </div>
                </div>
                <span className="text-[10px] font-mono text-zinc-500 border border-white/[0.06] px-2 py-0.5 rounded bg-white/[0.02]">
                  Stage {index + 1} of 5
                </span>
              </div>

              {/* Description */}
              <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                {s.description}
              </p>

              {/* Technical Specifications */}
              <div className="rounded-xl border border-white/[0.04] bg-[#0D0F17] p-4 space-y-2">
                <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 block">
                  Implementation Constraints & Rules
                </span>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-zinc-400">
                  {s.specs.map((spec, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-sky-400 font-mono text-[11px] mt-0.5">▹</span>
                      <span className="text-[11px] text-zinc-300 leading-relaxed">{spec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}

          {/* Bottom Action */}
          <div className="rounded-2xl border border-white/[0.08] bg-[#0C101A] p-8 text-center space-y-4">
            <h3 className="text-xl font-bold text-white tracking-tight">
              Ready to see the pipeline in action?
            </h3>
            <p className="text-xs text-zinc-400 max-w-md mx-auto">
              Open the studio and enter any topic to watch the decomposition and graph assembly happen in real time.
            </p>
            <div className="pt-2">
              <Link
                href="/app"
                className="inline-flex items-center gap-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-black px-5 py-2.5 text-xs font-semibold tracking-tight transition-all shadow-md"
              >
                <span>Launch Knowledge Studio</span>
                <ArrowRight size={13} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
