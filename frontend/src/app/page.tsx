"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  Graph, 
  ArrowRight, 
  Sliders, 
  Brain, 
  Cube,
  Clock,
  Target,
  MagnifyingGlass,
  Lightbulb,
  Sparkle,
  GitFork,
  Check,
  X,
  BookOpen,
  Cpu,
  GraduationCap
} from "@phosphor-icons/react";
import { DemoPreviewGraph } from "@/components/DemoPreviewGraph";

const CURATED_SEEDS = [
  { topic: "Quantum Computing", cat: "Physics" },
  { topic: "CRISPR Cas9", cat: "Genetics" },
  { topic: "Transformer Attention", cat: "AI / ML" },
  { topic: "Plate Tectonics", cat: "Geology" },
  { topic: "Photosynthesis", cat: "Biology" },
  { topic: "Game Theory", cat: "Economics" },
];

interface TopicLibraryItem {
  title: string;
  category: "Physics" | "Biology" | "AI / ML" | "Economics" | "Geology";
  nodeCount: number;
  description: string;
  complexity: "Beginner" | "Intermediate" | "Advanced";
}

const TOPIC_LIBRARY: TopicLibraryItem[] = [
  {
    title: "Quantum Computing & Qubits",
    category: "Physics",
    nodeCount: 12,
    description: "Superposition, quantum entanglement, logic gates, and decoherence error limits.",
    complexity: "Advanced",
  },
  {
    title: "Photosynthesis & Calvin Cycle",
    category: "Biology",
    nodeCount: 10,
    description: "Thylakoid light absorption, photolysis, ATP generation, and carbon fixation.",
    complexity: "Intermediate",
  },
  {
    title: "Transformer Self-Attention",
    category: "AI / ML",
    nodeCount: 14,
    description: "Query-Key-Value matrices, scaled dot-product attention, multi-head projection.",
    complexity: "Advanced",
  },
  {
    title: "CRISPR Cas9 Gene Editing",
    category: "Biology",
    nodeCount: 9,
    description: "Guide RNA targeting, Cas9 endonuclease cleavage, and non-homologous end joining.",
    complexity: "Intermediate",
  },
  {
    title: "Plate Tectonics & Subduction",
    category: "Geology",
    nodeCount: 8,
    description: "Lithospheric convection, mantle plumes, oceanic trenches, and seismic orogeny.",
    complexity: "Beginner",
  },
  {
    title: "Game Theory & Nash Equilibrium",
    category: "Economics",
    nodeCount: 11,
    description: "Zero-sum games, dominant strategies, payoff matrices, and Pareto efficiency.",
    complexity: "Intermediate",
  },
  {
    title: "General Relativity & Spacetime",
    category: "Physics",
    nodeCount: 13,
    description: "Equivalence principle, metric tensors, geodesics, and gravitational lensing.",
    complexity: "Advanced",
  },
  {
    title: "Central Banking & Monetary Policy",
    category: "Economics",
    nodeCount: 10,
    description: "Interest rate channels, fractional reserves, quantitative easing, and inflation targets.",
    complexity: "Intermediate",
  },
];

const PREVIEW_DATA: Record<
  string,
  {
    label: string;
    category: string;
    eli5: string;
    beginner: string;
    intermediate: string;
    advanced: string;
    analogy: string;
    key_terms: string[];
  }
> = {
  node_1: {
    label: "Photosynthesis",
    category: "core",
    eli5: "Plants capture sunlight like tiny solar panels, drink water from the soil, and breathe in air to make food so they can grow!",
    beginner: "The biochemical process by which plants and algae convert light energy into glucose, releasing oxygen as a byproduct.",
    intermediate: "Photochemical reaction in chloroplasts coupling photosystem II/I electron transport with the ATP-generating Calvin cycle.",
    advanced: "A two-stage bioenergetic pathway coupling thylakoid Z-scheme photophosphorylation with stromal RuBisCO carbon fixation.",
    analogy: "A solar-powered automated bakery that turns water and atmospheric air into sugar.",
    key_terms: ["Chloroplast", "Photolysis", "Glucose", "RuBisCO"],
  },
  node_2: {
    label: "Chloroplast",
    category: "component",
    eli5: "The green kitchen inside plant leaves where all the plant food is cooked using sunlight!",
    beginner: "Specialized plant cell organelle containing chlorophyll pigments and membrane structures for photosynthesis.",
    intermediate: "Double-membrane plastid with internal thylakoids stacked into grana suspended in an enzyme-rich stroma.",
    advanced: "Endosymbiotic organelle harboring its own circular genome, thylakoid proton-motive force, and stromal metabolic cycles.",
    analogy: "A state-of-the-art biological factory containing solar collectors and chemical assembly lines.",
    key_terms: ["Thylakoid", "Stroma", "Grana", "Plastid"],
  },
  node_3: {
    label: "Light Reactions",
    category: "process",
    eli5: "The first step where the plant catches sunshine and uses water to charge up tiny rechargeable batteries!",
    beginner: "Light-dependent reactions in the thylakoids that split water to produce oxygen, ATP, and electron carriers.",
    intermediate: "Photon absorption in Photosystems II and I generating a proton gradient across the thylakoid lumen.",
    advanced: "Non-cyclic photophosphorylation driven by P680/P700 excitation complexes creating ATP synthase flux.",
    analogy: "Solar panels charging high-capacity batteries while venting harmless water steam.",
    key_terms: ["Photosystem II", "NADPH", "ATP Synthase", "Photons"],
  },
  node_4: {
    label: "Calvin Cycle",
    category: "process",
    eli5: "The recipe part where the plant takes trapped carbon from the air and builds delicious sweet sugar!",
    beginner: "Light-independent phase in the stroma that uses ATP to assemble carbon dioxide into sugar molecules.",
    intermediate: "Enzymatic fixation of CO2 onto RuBP by RuBisCO, followed by reduction into G3P carbohydrates.",
    advanced: "Triose phosphate pathway requiring 18 ATP and 12 NADPH per synthesized glucose molecule via RuBP carboxylase.",
    analogy: "An assembly line putting raw building blocks together using the power from the batteries.",
    key_terms: ["RuBisCO", "Carbon Fixation", "G3P", "Glucose"],
  },
  node_5: {
    label: "ATP & NADPH",
    category: "component",
    eli5: "The fully charged batteries carrying power from the sunlight step over to the sugar-making step!",
    beginner: "High-energy molecular carriers that transfer chemical energy and electrons between stages.",
    intermediate: "Adenosine triphosphate and reduced nicotinamide adenine dinucleotide phosphate acting as stoichiometric cofactors.",
    advanced: "Thermodynamic energy currencies driving endergonic carboxylations via pyrophosphate bond cleavage.",
    analogy: "Rechargeable power packs shuttling between the generator and the assembly robot.",
    key_terms: ["ATP", "NADPH", "Phosphorylation", "Redox"],
  },
};

export default function LandingPage() {
  const router = useRouter();
  const [topicInput, setTopicInput] = useState("");
  const [selectedNodeId, setSelectedNodeId] = useState("node_1");
  const [activeLevel, setActiveLevel] = useState<"eli5" | "beginner" | "intermediate" | "advanced">("beginner");
  const [filterCategory, setFilterCategory] = useState<string>("All");

  const activeNode = PREVIEW_DATA[selectedNodeId] || PREVIEW_DATA["node_1"];

  const handleLaunch = (topic: string) => {
    const target = topic.trim() || "Photosynthesis";
    router.push(`/app?topic=${encodeURIComponent(target)}`);
  };

  const filteredTopics = filterCategory === "All" 
    ? TOPIC_LIBRARY 
    : TOPIC_LIBRARY.filter((item) => item.category === filterCategory);

  return (
    <div className="flex-1 w-full bg-[#08090C] text-zinc-100 selection:bg-sky-500/20 selection:text-sky-300">
      {/* 1. HERO SECTION */}
      <section className="relative pt-10 pb-14 lg:pt-14 lg:pb-20 border-b border-white/[0.06] ambient-glow">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Top text header */}
          <div className="text-center max-w-3xl mx-auto space-y-3.5 mb-8">
            {/* Pill */}
            <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-3.5 py-1 text-xs text-zinc-300">
              <span className="flex h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
              <span className="font-medium text-white">Lumina 1.0</span>
              <span className="text-zinc-600">/</span>
              <span className="text-zinc-400">Interactive Concept Mapper</span>
            </div>

            {/* Headline */}
            <h1 className="text-3xl sm:text-5xl lg:text-[54px] font-semibold tracking-[-0.035em] text-white leading-[1.12]">
              Master complex topics with <br className="hidden sm:inline" />
              <span className="text-transparent bg-clip-text bg-gradient-to-b from-white via-zinc-200 to-zinc-400">
                visual knowledge graphs.
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-sm sm:text-base text-zinc-400 max-w-xl mx-auto leading-relaxed">
              Ditch dense walls of linear text. Lumina deconstructs any domain into interconnected concepts with multi-level explanations and active recall quizzes.
            </p>

            {/* Command Search Bar */}
            <div className="pt-1.5 max-w-xl mx-auto">
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  handleLaunch(topicInput);
                }}
                className="flex items-center h-12 rounded-xl border border-white/[0.12] bg-[#0E1018]/90 backdrop-blur-xl px-3.5 shadow-lg focus-within:border-white/30 focus-within:ring-1 focus-within:ring-white/10 transition-all"
              >
                <MagnifyingGlass size={16} weight="bold" className="text-zinc-500 mr-2.5 shrink-0" />
                <input
                  type="text"
                  value={topicInput}
                  onChange={(e) => setTopicInput(e.target.value)}
                  placeholder="Enter any topic or paste study notes..."
                  className="w-full bg-transparent text-sm text-zinc-100 placeholder:text-zinc-500 outline-none"
                />
                <button
                  type="submit"
                  className="flex items-center gap-1.5 rounded-lg bg-white hover:bg-zinc-200 text-zinc-950 px-3.5 py-1.5 text-xs font-semibold tracking-tight transition-all shrink-0 ml-2"
                >
                  <span>Generate Map</span>
                  <ArrowRight size={12} weight="bold" />
                </button>
              </form>

              {/* Suggestions */}
              <div className="flex items-center justify-center gap-1.5 flex-wrap pt-2.5 text-xs">
                <span className="text-zinc-500 text-[11px] font-mono mr-1">Suggestions:</span>
                {CURATED_SEEDS.slice(0, 4).map((s) => (
                  <button
                    key={s.topic}
                    onClick={() => handleLaunch(s.topic)}
                    className="text-zinc-400 hover:text-white px-2 py-0.5 rounded border border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.05] transition-colors text-[11px]"
                  >
                    {s.topic}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* INTERACTIVE WORKSPACE PREVIEW (Real ReactFlow Canvas) */}
          <div className="max-w-5xl mx-auto rounded-2xl border border-white/[0.1] bg-[#0A0C12] shadow-[0_0_50px_rgba(0,0,0,0.8),0_0_80px_rgba(56,189,248,0.06)] overflow-hidden">
            {/* Window bar */}
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/[0.06] bg-[#08090C]/80">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-zinc-700" />
                  <div className="w-2.5 h-2.5 rounded-full bg-zinc-700" />
                  <div className="w-2.5 h-2.5 rounded-full bg-zinc-700" />
                </div>
                <span className="text-zinc-600 text-xs mx-1">|</span>
                <span className="text-xs font-mono text-zinc-300">photosynthesis.lumina</span>
                <span className="text-[10px] font-mono text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded bg-emerald-500/10">
                  Interactive Studio
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[11px] text-zinc-500 font-mono hidden sm:inline">Drag nodes or click to inspect</span>
                <Link
                  href="/app?topic=Photosynthesis"
                  className="flex items-center gap-1 text-xs text-zinc-300 hover:text-white font-medium border border-white/[0.1] bg-white/[0.04] px-2.5 py-1 rounded-md transition-colors"
                >
                  <span>Open Full Studio</span>
                  <ArrowRight size={11} weight="bold" />
                </Link>
              </div>
            </div>

            {/* Interactive simulation area */}
            <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[440px]">
              {/* Graph canvas with real React Flow */}
              <div className="lg:col-span-7 relative border-b lg:border-b-0 lg:border-r border-white/[0.06]">
                <DemoPreviewGraph 
                  selectedNodeId={selectedNodeId}
                  onSelectNode={(nodeId) => setSelectedNodeId(nodeId)}
                />
              </div>

              {/* Inspector panel */}
              <div className="lg:col-span-5 p-5 sm:p-6 bg-[#0A0C12] space-y-4 flex flex-col justify-between">
                <div className="space-y-4">
                  {/* Concept header */}
                  <div className="flex items-start justify-between border-b border-white/[0.06] pb-3">
                    <div>
                      <span className="text-[10px] font-mono uppercase text-zinc-500 tracking-wider">Concept Primitive</span>
                      <h3 className="text-base font-bold text-white tracking-tight">
                        {activeNode.label}
                      </h3>
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/[0.04] text-zinc-300 border border-white/[0.08] uppercase">
                      {activeNode.category}
                    </span>
                  </div>

                  {/* Level Switcher */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-mono uppercase text-zinc-500 tracking-wider">Depth Calibration</span>
                    <div className="grid grid-cols-4 gap-1 p-1 rounded-lg border border-white/[0.08] bg-[#0E1018]">
                      {(["eli5", "beginner", "intermediate", "advanced"] as const).map((lvl) => (
                        <button
                          key={lvl}
                          onClick={() => setActiveLevel(lvl)}
                          className={`py-1 text-[10px] font-medium rounded uppercase transition-all ${
                            activeLevel === lvl
                              ? "bg-white/[0.1] text-white border border-white/20 font-semibold"
                              : "text-zinc-500 hover:text-zinc-300"
                          }`}
                        >
                          {lvl}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Explanation text */}
                  <div className="rounded-xl border border-white/[0.06] bg-[#0E1018] p-3.5 space-y-1.5 min-h-[110px]">
                    <span className="text-[10px] font-mono text-zinc-500 uppercase">Explanation ({activeLevel})</span>
                    <p className="text-xs text-zinc-200 leading-relaxed">
                      {activeNode[activeLevel]}
                    </p>
                  </div>

                  {/* Analogy */}
                  <div className="rounded-xl border border-amber-500/20 bg-amber-500/[0.03] p-3 text-xs space-y-1">
                    <div className="flex items-center gap-1.5 text-amber-400 font-semibold text-[11px]">
                      <Lightbulb size={13} weight="bold" />
                      <span>Real-World Analogy</span>
                    </div>
                    <p className="text-zinc-300 text-[11px] leading-relaxed">
                      {activeNode.analogy}
                    </p>
                  </div>
                </div>

                {/* Footer link to studio */}
                <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-[11px] text-zinc-400 font-mono">
                    <Sparkle size={12} className="text-sky-400" />
                    <span>Active Recall Ready</span>
                  </div>
                  <Link
                    href={`/app?topic=${encodeURIComponent(activeNode.label)}`}
                    className="text-xs text-zinc-300 hover:text-white font-medium inline-flex items-center gap-1"
                  >
                    <span>Launch in Studio</span>
                    <ArrowRight size={11} weight="bold" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. PLATFORM METRICS STRIP */}
      <section className="py-12 border-b border-white/[0.06] bg-[#0A0C12]/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div className="space-y-1">
              <span className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">8–15</span>
              <p className="text-xs font-mono text-zinc-400 uppercase">Atomic Concepts / Map</p>
              <p className="text-[11px] text-zinc-500">Filtered for highest pedagogical signal</p>
            </div>
            <div className="space-y-1">
              <span className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">&lt; 1.8s</span>
              <p className="text-xs font-mono text-zinc-400 uppercase">Dagre Layout Time</p>
              <p className="text-[11px] text-zinc-500">Instant client-side coordinate rendering</p>
            </div>
            <div className="space-y-1">
              <span className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">4 Levels</span>
              <p className="text-xs font-mono text-zinc-400 uppercase">Adaptive Depth Tiers</p>
              <p className="text-[11px] text-zinc-500">From ELI5 analogy to post-graduate rigor</p>
            </div>
            <div className="space-y-1">
              <span className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">100%</span>
              <p className="text-xs font-mono text-zinc-400 uppercase">Relational Assessment</p>
              <p className="text-[11px] text-zinc-500">Tests concept causality, not rote facts</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. THE PROBLEM VS SOLUTION: LINEAR READING VS SPATIAL GRAPH */}
      <section className="py-20 border-b border-white/[0.06]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <span className="text-xs font-mono font-semibold uppercase tracking-wider text-sky-400">
              Cognitive Architecture
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold text-white tracking-tight">
              Why Linear Text Fails Complex Ideas
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
              Knowledge is an associative web of dependencies. Forcing it into 40-page linear chapters creates cognitive friction.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {/* The Old Way */}
            <div className="rounded-2xl border border-rose-500/20 bg-rose-500/[0.02] p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between border-b border-rose-500/10 pb-4">
                <div className="flex items-center gap-2 text-rose-400 font-semibold text-sm">
                  <X size={16} weight="bold" />
                  <span>The Linear Information Trap</span>
                </div>
                <span className="text-[10px] font-mono text-rose-400/70 uppercase">Textbooks & Articles</span>
              </div>

              <ul className="space-y-4 text-xs sm:text-sm text-zinc-400">
                <li className="flex items-start gap-2.5">
                  <span className="text-rose-400 shrink-0 mt-0.5">•</span>
                  <span><strong className="text-zinc-200">1D Sequence:</strong> Forces multidimensional relationships into a flat line of words.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-rose-400 shrink-0 mt-0.5">•</span>
                  <span><strong className="text-zinc-200">Cognitive Overload:</strong> Working memory wastes energy juggling unseen prerequisites and dependencies.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-rose-400 shrink-0 mt-0.5">•</span>
                  <span><strong className="text-zinc-200">Rigid Level:</strong> Written for one arbitrary reading level—too basic or overwhelmingly dense.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-rose-400 shrink-0 mt-0.5">•</span>
                  <span><strong className="text-zinc-200">Passive Illusion:</strong> Scanning paragraphs creates an illusion of competence without relational recall.</span>
                </li>
              </ul>
            </div>

            {/* The Lumina Way */}
            <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.02] p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between border-b border-emerald-500/10 pb-4">
                <div className="flex items-center gap-2 text-emerald-400 font-semibold text-sm">
                  <Check size={16} weight="bold" />
                  <span>The Lumina Spatial Advantage</span>
                </div>
                <span className="text-[10px] font-mono text-emerald-400/70 uppercase">Topological DAG</span>
              </div>

              <ul className="space-y-4 text-xs sm:text-sm text-zinc-300">
                <li className="flex items-start gap-2.5">
                  <span className="text-emerald-400 shrink-0 mt-0.5">•</span>
                  <span><strong className="text-white">Spatial Mental Schema:</strong> Direct visualization of how every concept links, feeds, or regulates another.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-emerald-400 shrink-0 mt-0.5">•</span>
                  <span><strong className="text-white">Zero Working Memory Waste:</strong> The graph externalizes the domain structure, freeing your mind for deep synthesis.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-emerald-400 shrink-0 mt-0.5">•</span>
                  <span><strong className="text-white">On-Demand Depth:</strong> Dial explanations instantly between ELI5, Beginner, Intermediate, and Advanced.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-emerald-400 shrink-0 mt-0.5">•</span>
                  <span><strong className="text-white">Active Relational Quizzing:</strong> Tests your grasp of causality and dependency, cementing memory.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 4. PLATFORM CAPABILITIES DEEP DIVE */}
      <section className="py-20 border-b border-white/[0.06] bg-[#0A0C12]/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <span className="text-xs font-mono font-semibold uppercase tracking-wider text-emerald-400">
              Platform Features
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold text-white tracking-tight">
              Engineered for Deep Learning
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
              Every interface element is calibrated to maximize signal-to-noise ratio and cognitive transfer.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {/* Feature 1 */}
            <div className="rounded-xl border border-white/[0.08] bg-[#0A0C12] p-6 space-y-3">
              <div className="w-8 h-8 rounded-lg border border-sky-500/20 bg-sky-500/10 flex items-center justify-center text-sky-400">
                <Target size={16} weight="bold" />
              </div>
              <h3 className="text-sm font-semibold text-white">Semantic Primitive Extraction</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Extracts exactly 8 to 15 irreducible concepts categorized as Core, Process, Component, Event, Person, or Definition to eliminate clutter.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="rounded-xl border border-white/[0.08] bg-[#0A0C12] p-6 space-y-3">
              <div className="w-8 h-8 rounded-lg border border-emerald-500/20 bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                <GitFork size={16} weight="bold" />
              </div>
              <h3 className="text-sm font-semibold text-white">Directed Acyclic Graph (Dagre)</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Mathematically optimizes node positioning to reflect causal flow, upstream prerequisites, and downstream consequences without edge crossings.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="rounded-xl border border-white/[0.08] bg-[#0A0C12] p-6 space-y-3">
              <div className="w-8 h-8 rounded-lg border border-amber-500/20 bg-amber-500/10 flex items-center justify-center text-amber-400">
                <Sliders size={16} weight="bold" />
              </div>
              <h3 className="text-sm font-semibold text-white">4-Tier Cognitive Scaffolding</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Tackle difficult subjects with ELI5 intuitive metaphors first, then elevate into formal definitions and mathematical rigor at your own pace.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="rounded-xl border border-white/[0.08] bg-[#0A0C12] p-6 space-y-3">
              <div className="w-8 h-8 rounded-lg border border-blue-500/20 bg-blue-500/10 flex items-center justify-center text-blue-400">
                <Brain size={16} weight="bold" />
              </div>
              <h3 className="text-sm font-semibold text-white">Causal & Relational Quizzing</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Dynamic multiple-choice questions verify your understanding of how concepts interact and what breaks when a component is modified.
              </p>
            </div>

            {/* Feature 5 */}
            <div className="rounded-xl border border-white/[0.08] bg-[#0A0C12] p-6 space-y-3">
              <div className="w-8 h-8 rounded-lg border border-teal-500/20 bg-teal-500/10 flex items-center justify-center text-teal-400">
                <Cpu size={16} weight="bold" />
              </div>
              <h3 className="text-sm font-semibold text-white">Multi-Layout Topology</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Toggle between Hierarchical DAG, Horizontal Process Pipelines, and Radial Network representations to match the natural geometry of each topic.
              </p>
            </div>

            {/* Feature 6 */}
            <div className="rounded-xl border border-white/[0.08] bg-[#0A0C12] p-6 space-y-3">
              <div className="w-8 h-8 rounded-lg border border-violet-500/20 bg-violet-500/10 flex items-center justify-center text-violet-400">
                <BookOpen size={16} weight="bold" />
              </div>
              <h3 className="text-sm font-semibold text-white">Paste Textbook & Notes</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Paste up to 2,000 characters from lecture transcripts, research papers, or syllabus notes to instantly convert unstructured text into a map.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. CURATED KNOWLEDGE LIBRARY (Interactive Topic Explorer) */}
      <section className="py-20 border-b border-white/[0.06]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4">
            <div>
              <span className="text-xs font-mono font-semibold uppercase tracking-wider text-sky-400">
                Topic Library
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight mt-1">
                Explore Pre-Mapped Knowledge Domains
              </h2>
              <p className="text-xs sm:text-sm text-zinc-400 mt-1">
                Select any domain to immediately launch an interactive studio workspace.
              </p>
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center gap-1.5 flex-wrap">
              {["All", "Physics", "Biology", "AI / ML", "Economics", "Geology"].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setFilterCategory(cat)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                    filterCategory === cat
                      ? "bg-white text-zinc-950 font-semibold shadow-sm"
                      : "text-zinc-400 hover:text-white border border-white/[0.08] bg-white/[0.02]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {filteredTopics.map((item) => (
              <div
                key={item.title}
                onClick={() => handleLaunch(item.title)}
                className="group rounded-xl border border-white/[0.08] bg-[#0A0C12] p-5 space-y-3 hover:border-white/20 hover:bg-[#0D1018] cursor-pointer transition-all flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[10px] font-mono">
                    <span className="text-sky-400">{item.category}</span>
                    <span className="text-zinc-500">{item.nodeCount} Concepts</span>
                  </div>
                  <h3 className="text-sm font-semibold text-white group-hover:text-sky-300 transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-white/[0.04]">
                  <span className="text-[10px] font-mono text-zinc-500">
                    {item.complexity}
                  </span>
                  <span className="text-xs text-zinc-400 group-hover:text-white group-hover:translate-x-0.5 transition-all flex items-center gap-1 font-medium">
                    <span>Explore</span>
                    <ArrowRight size={11} />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. HOW IT WORKS 5-STAGE PIPELINE STRIP */}
      <section className="py-20 border-b border-white/[0.06] bg-[#0A0C12]/20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <span className="text-xs font-mono font-semibold uppercase tracking-wider text-zinc-400">
              System Architecture
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold text-white tracking-tight">
              The 5-Stage Synthesis Engine
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
              How Lumina transforms raw queries into explorable interactive cognitive graphs in seconds.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 max-w-6xl mx-auto">
            <div className="rounded-xl border border-white/[0.06] bg-[#0A0C12] p-4 space-y-2">
              <span className="text-xs font-mono text-sky-400 font-semibold">Stage 01</span>
              <h4 className="text-xs font-bold text-white">Decomposition</h4>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                Structured prompt commands LLM to extract 8–15 atomic concepts with strict semantic tags.
              </p>
            </div>

            <div className="rounded-xl border border-white/[0.06] bg-[#0A0C12] p-4 space-y-2">
              <span className="text-xs font-mono text-emerald-400 font-semibold">Stage 02</span>
              <h4 className="text-xs font-bold text-white">DAG Computation</h4>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                Dagre calculates node coordinates, rank separation, and edge routing to minimize crossings.
              </p>
            </div>

            <div className="rounded-xl border border-white/[0.06] bg-[#0A0C12] p-4 space-y-2">
              <span className="text-xs font-mono text-amber-400 font-semibold">Stage 03</span>
              <h4 className="text-xs font-bold text-white">Depth Calibration</h4>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                Generates 4-tier parallel explanations from intuitive analogies to formal domain rigor.
              </p>
            </div>

            <div className="rounded-xl border border-white/[0.06] bg-[#0A0C12] p-4 space-y-2">
              <span className="text-xs font-mono text-blue-400 font-semibold">Stage 04</span>
              <h4 className="text-xs font-bold text-white">Active Recall</h4>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                Synthesizes causal scenario MCQs targeting node dependencies and system failure modes.
              </p>
            </div>

            <div className="rounded-xl border border-white/[0.06] bg-[#0A0C12] p-4 space-y-2">
              <span className="text-xs font-mono text-teal-400 font-semibold">Stage 05</span>
              <h4 className="text-xs font-bold text-white">Neural Voice</h4>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                Converts node explanations into streaming audio for simultaneous dual-coding retention.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. COGNITIVE SCIENCE FOUNDATION */}
      <section className="py-20 border-b border-white/[0.06]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-12 text-center">
          <div className="space-y-3">
            <span className="text-xs font-mono font-semibold uppercase tracking-wider text-sky-400">
              Educational Psychology
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Grounded in Peer-Reviewed Cognitive Science
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 max-w-xl mx-auto leading-relaxed">
              LUMINA was built on empirical psychology research proving that spatial and relational representations dramatically outperform rote text.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-left">
            <div className="rounded-xl border border-white/[0.08] bg-[#0A0C12] p-6 space-y-3">
              <div className="flex items-center gap-2 text-sky-400 font-semibold text-xs">
                <GraduationCap size={16} weight="bold" />
                <span>Dual-Coding Theory (Paivio, 1986)</span>
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Visual schemas and verbal explanations are processed through separate neural pathways. Activating both simultaneously boosts conceptual recall by up to 400% compared to text alone.
              </p>
            </div>

            <div className="rounded-xl border border-white/[0.08] bg-[#0A0C12] p-6 space-y-3">
              <div className="flex items-center gap-2 text-emerald-400 font-semibold text-xs">
                <GraduationCap size={16} weight="bold" />
                <span>Cognitive Load Theory (Sweller, 1988)</span>
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed">
                By offloading relational topology from internal working memory onto an interactive canvas, extraneous load drops to zero, freeing working memory for genuine schema construction.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 8. FINAL CONVERSION BANNER */}
      <section className="py-24 text-center ambient-glow">
        <div className="mx-auto max-w-2xl px-4 space-y-6">
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
            Start Exploring Knowledge Spatially
          </h2>
          <p className="text-xs sm:text-base text-zinc-400 leading-relaxed max-w-lg mx-auto">
            Experience the clarity of visual concept mapping. 100% open-source, built for self-learners, researchers, and students.
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <Link
              href="/app"
              className="inline-flex items-center gap-2 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 px-6 py-3 text-xs font-semibold tracking-tight transition-all shadow-lg"
            >
              <span>Launch Studio Free</span>
              <ArrowRight size={13} weight="bold" />
            </Link>
            <Link
              href="/features"
              className="inline-flex items-center gap-2 rounded-xl border border-white/[0.1] bg-white/[0.03] hover:bg-white/[0.08] text-zinc-300 px-5 py-3 text-xs font-medium tracking-tight transition-all"
            >
              <span>Explore Features</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
