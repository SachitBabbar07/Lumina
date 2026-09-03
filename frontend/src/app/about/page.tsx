import Link from "next/link";
import { 
  Info, 
  Brain, 
  BookOpen, 
  Users, 
  ArrowRight, 
  Code, 
  Sparkle, 
  Target, 
  GraduationCap 
} from "@phosphor-icons/react/dist/ssr";

export default function AboutPage() {
  return (
    <div className="flex-1 w-full bg-[#08090C] text-zinc-100 selection:bg-sky-500/20 selection:text-sky-300">
      {/* Hero Header */}
      <section className="relative pt-20 pb-12 border-b border-white/[0.06] ambient-glow">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-sky-500/20 bg-sky-500/[0.06] px-3.5 py-1 text-xs font-medium text-sky-300 mb-4">
            <Info size={13} className="text-sky-400" />
            <span>Mission & Cognitive Science</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight mb-4">
            Re-architecting How Humans Absorb Complex Knowledge.
          </h1>
          <p className="text-xs sm:text-base text-zinc-400 max-w-xl mx-auto leading-relaxed">
            LUMINA was created to solve the fundamental mismatch between linear text presentation and the associative, spatial nature of human cognition.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-16">
          {/* 1. The Core Problem */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-mono font-semibold text-rose-400 uppercase tracking-wider">
              <span>01 / The Cognitive Challenge</span>
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              The Linear Information Trap
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
              When encountering a complex discipline—whether quantum physics, genetic recombination, or macroeconomics—the standard mediums of instruction are linear: 600-page textbooks, lengthy Wikipedia articles, and 2-hour lecture transcripts.
            </p>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
              However, human knowledge is <strong className="text-zinc-200">not linear</strong>. Concepts exist in interdependent semantic webs. When a student is forced to read linearly, excessive cognitive load is wasted on mentally keeping track of dependencies, leaving minimal mental capacity for genuine conceptual consolidation.
            </p>
          </div>

          {/* 2. Scientific Foundations */}
          <div className="space-y-6">
            <div className="flex items-center gap-2 text-xs font-mono font-semibold text-sky-400 uppercase tracking-wider">
              <span>02 / The Research Foundation</span>
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              Grounded in Cognitive Psychology
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="rounded-xl border border-white/[0.08] bg-[#0A0C12] p-6 space-y-3">
                <div className="w-8 h-8 rounded-lg border border-sky-500/30 bg-sky-500/10 flex items-center justify-center text-sky-400">
                  <Brain size={16} />
                </div>
                <h3 className="text-sm font-semibold text-white">Dual-Coding Theory (Paivio)</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Information is processed through two distinct mental channels: non-verbal (spatial/visual) and verbal (textual). Presenting knowledge as an explorable topological graph coupled with structured text engages both channels simultaneously, dramatically improving retention.
                </p>
              </div>

              <div className="rounded-xl border border-white/[0.08] bg-[#0A0C12] p-6 space-y-3">
                <div className="w-8 h-8 rounded-lg border border-emerald-500/30 bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                  <Target size={16} />
                </div>
                <h3 className="text-sm font-semibold text-white">Cognitive Load Theory (Sweller)</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Working memory is strictly finite. By externalizing the relational structure of a domain onto an interactive canvas with clear semantic classes, extraneous cognitive load is eliminated, unlocking germane cognitive load for deep schema creation.
                </p>
              </div>
            </div>
          </div>

          {/* 3. Team & Hackathon Story */}
          <div className="space-y-6">
            <div className="flex items-center gap-2 text-xs font-mono font-semibold text-teal-400 uppercase tracking-wider">
              <span>03 / Project & Development</span>
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              Built for the September AI Challenge
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
              LUMINA is an open-source collaboration built specifically for the Education + AI/ML track. The goal was to build a production-grade web application that proves AI can be used for genuine pedagogical empowerment rather than superficial text summaries.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
              <div className="rounded-xl border border-white/[0.08] bg-[#0A0C12] p-5 space-y-2">
                <span className="text-xs font-semibold text-white">Sachit Babbar</span>
                <p className="text-xs text-sky-400 font-mono">Frontend Lead & UI/UX</p>
                <p className="text-[11px] text-zinc-400 leading-relaxed">
                  Engineered the Next.js 14 architecture, React Flow graph canvas, Framer Motion transitions, and design system.
                </p>
              </div>

              <div className="rounded-xl border border-white/[0.08] bg-[#0A0C12] p-5 space-y-2">
                <span className="text-xs font-semibold text-white">Lovejeet Singh</span>
                <p className="text-xs text-teal-400 font-mono">Backend Lead & System Integration</p>
                <p className="text-[11px] text-zinc-400 leading-relaxed">
                  Engineered the FastAPI backend, OpenAI structured prompting, Pydantic schemas, ElevenLabs voice narration, and end-to-end wiring.
                </p>
              </div>
            </div>
          </div>

          {/* 4. Philosophy & Principles */}
          <div className="rounded-2xl border border-white/[0.08] bg-[#0C101A] p-8 space-y-4">
            <h3 className="text-lg font-bold text-white tracking-tight">
              Our Principles: Zero AI-Slop, High Signal
            </h3>
            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
              LUMINA rejects generic AI placeholders, meaningless emojis, and superficial marketing copy. Every element on the screen exists for clarity, precision, and pedagogical depth.
            </p>
            <div className="pt-2">
              <Link
                href="/app"
                className="inline-flex items-center gap-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-black px-5 py-2.5 text-xs font-semibold tracking-tight transition-all shadow-md"
              >
                <span>Try Knowledge Studio</span>
                <ArrowRight size={13} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
