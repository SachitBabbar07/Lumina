import Link from "next/link";
import { BookOpen, Code, Terminal, Keyboard, ArrowRight } from "@phosphor-icons/react/dist/ssr";

export default function DocsPage() {
  return (
    <div className="flex-1 w-full bg-[#08090C] text-zinc-100 selection:bg-sky-500/20 selection:text-sky-300">
      {/* Hero Header */}
      <section className="relative pt-20 pb-12 border-b border-white/[0.06] ambient-glow">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-sky-500/20 bg-sky-500/[0.06] px-3.5 py-1 text-xs font-medium text-sky-300 mb-4">
            <BookOpen size={13} className="text-sky-400" />
            <span>Developer Reference & Specifications</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight mb-4">
            LUMINA API & System Docs
          </h1>
          <p className="text-xs sm:text-base text-zinc-400 max-w-xl mx-auto leading-relaxed">
            Technical contract, data models, endpoints, and keyboard navigation specifications.
          </p>
        </div>
      </section>

      {/* Main Documentation Body */}
      <section className="py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-16">
          {/* Base URL */}
          <div className="rounded-2xl border border-white/[0.08] bg-[#0A0C12] p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-2 text-xs font-mono font-semibold text-sky-400 uppercase">
              <Terminal size={14} />
              <span>Base Configuration</span>
            </div>
            <h2 className="text-lg font-bold text-white">API Base URL</h2>
            <p className="text-xs text-zinc-400 leading-relaxed">
              In development, the FastAPI backend listens on port 8000. In production, the frontend reads the environment variable <code className="text-sky-300 bg-white/[0.04] px-1.5 py-0.5 rounded font-mono text-[11px]">NEXT_PUBLIC_API_URL</code>.
            </p>
            <div className="rounded-xl border border-white/[0.06] bg-[#0D0F17] p-3 text-xs font-mono text-zinc-300">
              <span className="text-zinc-500"># Development Endpoint</span><br />
              http://localhost:8000
            </div>
          </div>

          {/* Endpoints Table & Reference */}
          <div className="space-y-8">
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight mb-1">
                API Endpoints
              </h2>
              <p className="text-xs text-zinc-400">
                All requests and responses use JSON over HTTPS, except for <code className="text-zinc-300 font-mono text-[11px]">/api/narrate</code> which streams MP3 audio.
              </p>
            </div>

            {/* Endpoint 1: Health */}
            <div className="rounded-xl border border-white/[0.08] bg-[#0A0C12] p-6 space-y-4">
              <div className="flex items-center gap-3">
                <span className="px-2.5 py-1 rounded bg-emerald-500/10 text-emerald-400 font-mono text-xs font-bold border border-emerald-500/20">
                  GET
                </span>
                <code className="text-sm font-mono text-white font-semibold">/api/health</code>
              </div>
              <p className="text-xs text-zinc-400">
                Health check endpoint called on client mount to verify backend connectivity.
              </p>
              <div className="rounded-lg border border-white/[0.06] bg-[#0D0F17] p-3 text-xs font-mono text-zinc-300">
                {`{ "status": "ok", "version": "0.1.0" }`}
              </div>
            </div>

            {/* Endpoint 2: Extract */}
            <div className="rounded-xl border border-white/[0.08] bg-[#0A0C12] p-6 space-y-4">
              <div className="flex items-center gap-3">
                <span className="px-2.5 py-1 rounded bg-sky-500/10 text-sky-400 font-mono text-xs font-bold border border-sky-500/20">
                  POST
                </span>
                <code className="text-sm font-mono text-white font-semibold">/api/extract</code>
              </div>
              <p className="text-xs text-zinc-400">
                Decomposes a topic string into 8–15 concept nodes and directed relationship edges.
              </p>
              <div className="space-y-2">
                <span className="text-[10px] font-mono uppercase text-zinc-500">Request Body</span>
                <div className="rounded-lg border border-white/[0.06] bg-[#0D0F17] p-3 text-xs font-mono text-zinc-300">
                  {`{ "topic": "Photosynthesis" }`}
                </div>
              </div>
              <div className="space-y-2">
                <span className="text-[10px] font-mono uppercase text-zinc-500">Response Schema</span>
                <div className="rounded-lg border border-white/[0.06] bg-[#0D0F17] p-3 text-xs font-mono text-zinc-300 overflow-x-auto">
{`{
  "topic": "Photosynthesis",
  "summary": "Photosynthesis converts light energy into glucose...",
  "nodes": [
    {
      "id": "node_1",
      "label": "Photosynthesis",
      "category": "core",
      "description": "Process converting light into chemical energy"
    }
  ],
  "edges": [
    {
      "id": "edge_1",
      "source": "node_1",
      "target": "node_2",
      "relationship": "occurs inside"
    }
  ]
}`}
                </div>
              </div>
            </div>

            {/* Endpoint 3: Explain */}
            <div className="rounded-xl border border-white/[0.08] bg-[#0A0C12] p-6 space-y-4">
              <div className="flex items-center gap-3">
                <span className="px-2.5 py-1 rounded bg-sky-500/10 text-sky-400 font-mono text-xs font-bold border border-sky-500/20">
                  POST
                </span>
                <code className="text-sm font-mono text-white font-semibold">/api/explain</code>
              </div>
              <p className="text-xs text-zinc-400">
                Generates a multi-paragraph explanation, analogy, example, and key terms for a specific concept at a chosen difficulty level.
              </p>
              <div className="rounded-lg border border-white/[0.06] bg-[#0D0F17] p-3 text-xs font-mono text-zinc-300">
{`// Request
{
  "concept": "Chloroplast",
  "topic_context": "Photosynthesis",
  "level": "beginner" // "eli5" | "beginner" | "intermediate" | "advanced"
}`}
              </div>
            </div>

            {/* Endpoint 4: Quiz */}
            <div className="rounded-xl border border-white/[0.08] bg-[#0A0C12] p-6 space-y-4">
              <div className="flex items-center gap-3">
                <span className="px-2.5 py-1 rounded bg-sky-500/10 text-sky-400 font-mono text-xs font-bold border border-sky-500/20">
                  POST
                </span>
                <code className="text-sm font-mono text-white font-semibold">/api/quiz</code>
              </div>
              <p className="text-xs text-zinc-400">
                Generates multiple-choice assessment questions evaluating relationships and dependencies between concepts.
              </p>
              <div className="rounded-lg border border-white/[0.06] bg-[#0D0F17] p-3 text-xs font-mono text-zinc-300">
{`// Request
{
  "topic": "Photosynthesis",
  "concepts": ["Chloroplast", "Calvin Cycle", "ATP"],
  "num_questions": 4
}`}
              </div>
            </div>

            {/* Endpoint 5: Narrate */}
            <div className="rounded-xl border border-white/[0.08] bg-[#0A0C12] p-6 space-y-4">
              <div className="flex items-center gap-3">
                <span className="px-2.5 py-1 rounded bg-sky-500/10 text-sky-400 font-mono text-xs font-bold border border-sky-500/20">
                  POST
                </span>
                <code className="text-sm font-mono text-white font-semibold">/api/narrate</code>
              </div>
              <p className="text-xs text-zinc-400">
                Converts text to natural voice speech, returning an audio/mpeg binary stream.
              </p>
            </div>
          </div>

          {/* Keyboard Navigation */}
          <div className="rounded-2xl border border-white/[0.08] bg-[#0A0C12] p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-2 text-xs font-mono font-semibold text-emerald-400 uppercase">
              <Keyboard size={14} />
              <span>Accessibility & Shortcuts</span>
            </div>
            <h2 className="text-lg font-bold text-white">Keyboard Navigation</h2>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="border-b border-white/[0.06] text-zinc-400 font-mono uppercase">
                  <tr>
                    <th className="py-2.5 font-medium">Keybinding</th>
                    <th className="py-2.5 font-medium">Action</th>
                    <th className="py-2.5 font-medium">Context</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.04] text-zinc-300">
                  <tr>
                    <td className="py-2 font-mono"><kbd className="px-1.5 py-0.5 rounded bg-white/[0.06] border border-white/10">Esc</kbd></td>
                    <td>Close active node detail panel or dismiss quiz</td>
                    <td className="text-zinc-500">Knowledge Studio</td>
                  </tr>
                  <tr>
                    <td className="py-2 font-mono"><kbd className="px-1.5 py-0.5 rounded bg-white/[0.06] border border-white/10">S</kbd></td>
                    <td>Toggle summary and stats bar visibility</td>
                    <td className="text-zinc-500">Knowledge Studio</td>
                  </tr>
                  <tr>
                    <td className="py-2 font-mono"><kbd className="px-1.5 py-0.5 rounded bg-white/[0.06] border border-white/10">Enter</kbd></td>
                    <td>Submit current topic search</td>
                    <td className="text-zinc-500">Global Search Input</td>
                  </tr>
                  <tr>
                    <td className="py-2 font-mono">Scroll Wheel</td>
                    <td>Zoom in / zoom out on canvas</td>
                    <td className="text-zinc-500">Graph Canvas</td>
                  </tr>
                  <tr>
                    <td className="py-2 font-mono">Drag Canvas</td>
                    <td>Pan across the knowledge topology</td>
                    <td className="text-zinc-500">Graph Canvas</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
