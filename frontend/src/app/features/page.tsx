"use client";

import { useState } from "react";
import Link from "next/link";
import { 
  Graph, 
  Sliders, 
  Brain, 
  SpeakerHigh, 
  ArrowsClockwise, 
  CheckCircle,
  Compass,
  ArrowRight,
  Sparkle,
  TreeStructure,
  Waveform
} from "@phosphor-icons/react";

const FEATURES = [
  {
    id: "graph-engine",
    icon: TreeStructure,
    title: "Directed Acyclic Graph (DAG) Engine",
    badge: "Spatial Layout",
    description: "Transforms unstructured domain concepts into a visual hierarchy calculated in real time using the Dagre layout engine and React Flow canvas.",
    details: [
      "Optimal node separation preventing edge overlap",
      "Semantic color coding across 6 concept categories",
      "Dynamic interactive pan, zoom, and node dragging",
      "Minimap radar view for macroscopic navigation",
    ],
  },
  {
    id: "adaptive-depth",
    icon: Sliders,
    title: "4-Tier Pedagogical Depth Calibration",
    badge: "Adaptive AI",
    description: "Switch instantaneously between 4 distinct levels of cognitive depth, adjusting terminology, tone, and analogies to match your current familiarity.",
    details: [
      "ELI5: Playful metaphors and everyday playground analogies",
      "Beginner: Clear everyday vocabulary with gentle term introductions",
      "Intermediate: System mechanisms, formulas, and causal pathways",
      "Advanced: Rigorous technical depth, theoretical trade-offs, and edge cases",
    ],
  },
  {
    id: "relational-quiz",
    icon: Brain,
    title: "Relational Active Recall Assessments",
    badge: "Assessment",
    description: "Evaluates systemic comprehension of how concepts interact and depend on each other, rather than testing rote flashcard memorization.",
    details: [
      "Dependency testing: 'What happens if component X is removed?'",
      "Plausible distractors addressing common domain misconceptions",
      "Immediate pedagogical explanation for every answer choice",
      "Real-time scoring and mastery progress bar",
    ],
  },
  {
    id: "voice-synthesis",
    icon: Waveform,
    title: "Multi-Modal Neural Audio Synthesis",
    badge: "Voice Synthesis",
    description: "Listen to natural synthesized narration of any concept explanation, calibrated for auditory learners and reduced screen fatigue.",
    details: [
      "Streaming MP3 generation via ElevenLabs API",
      "Instant client-side fallback via browser Web Speech API",
      "Pacing optimized for complex concept retention",
      "Independent toggle per explanation level",
    ],
  },
  {
    id: "topology-modes",
    icon: ArrowsClockwise,
    title: "Multi-Topology Canvas Projection",
    badge: "Visualization",
    description: "Explore knowledge structures through distinct visual geometries depending on the nature of the domain.",
    details: [
      "Hierarchical Vertical: Ideal for taxonomic classifications and root-down causality",
      "Horizontal Pipeline: Ideal for chronological workflows and sequential processes",
      "Radial Constellation: Ideal for hub-and-spoke domains radiating from a core topic",
      "Instant layout recalculation without state loss",
    ],
  },
  {
    id: "progress-tracking",
    icon: CheckCircle,
    title: "Retention & Comprehension Tracker",
    badge: "Study Tools",
    description: "Track your active understanding across all nodes in the map. As you inspect explanations and master topics, track your percentage to completion.",
    details: [
      "Interactive checklist for every concept in the graph",
      "Category distribution breakdown (processes, components, definitions)",
      "Persistent exploration history drawer",
      "Instant reset and new map generation",
    ],
  },
];

export default function FeaturesPage() {
  const [selectedFeature, setSelectedFeature] = useState(FEATURES[0].id);

  return (
    <div className="flex-1 w-full bg-[#08090C] text-zinc-100 selection:bg-sky-500/20 selection:text-sky-300">
      {/* Header */}
      <section className="relative pt-20 pb-12 border-b border-white/[0.06] ambient-glow">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-sky-500/20 bg-sky-500/[0.06] px-3.5 py-1 text-xs font-medium text-sky-300 mb-4">
            <Compass size={13} weight="fill" className="text-sky-400" />
            <span>Core Capabilities & Engine Specifications</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight mb-4">
            Architected for Comprehension, Not Just Information.
          </h1>
          <p className="text-xs sm:text-base text-zinc-400 max-w-xl mx-auto leading-relaxed">
            Every feature in LUMINA is grounded in cognitive science to minimize extraneous mental friction and maximize associative memory formation.
          </p>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.id}
                  className="rounded-2xl border border-white/[0.08] bg-[#0A0C12] p-6 sm:p-7 space-y-4 hover:border-white/20 transition-all flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="w-9 h-9 rounded-lg border border-sky-500/20 bg-sky-500/10 flex items-center justify-center text-sky-400">
                        <Icon size={18} weight="bold" />
                      </div>
                      <span className="text-[10px] font-mono font-medium text-sky-300 border border-sky-500/20 bg-sky-500/[0.04] px-2 py-0.5 rounded">
                        {f.badge}
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-white tracking-tight">
                      {f.title}
                    </h3>
                    <p className="text-xs text-zinc-400 leading-relaxed">
                      {f.description}
                    </p>
                  </div>

                  <div className="border-t border-white/[0.06] pt-4 space-y-2">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 block">
                      Technical Attributes
                    </span>
                    <ul className="space-y-1.5 text-xs text-zinc-300">
                      {f.details.map((detail, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-sky-400 font-mono text-[10px] mt-0.5">·</span>
                          <span className="text-[11px] leading-snug">{detail}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>

          {/* CTA Box */}
          <div className="mt-16 rounded-2xl border border-sky-500/30 bg-[#0C101A] p-8 text-center max-w-3xl mx-auto space-y-4 shadow-xl">
            <h2 className="text-2xl font-bold text-white tracking-tight">
              Test the Engine in Knowledge Studio
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 max-w-md mx-auto">
              Experience all 6 capabilities in an interactive session with mock or live models.
            </p>
            <div className="pt-2">
              <Link
                href="/app"
                className="inline-flex items-center gap-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-black px-5 py-2.5 text-xs font-semibold tracking-tight transition-all shadow-md"
              >
                <span>Launch Knowledge Studio</span>
                <ArrowRight size={13} weight="bold" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
