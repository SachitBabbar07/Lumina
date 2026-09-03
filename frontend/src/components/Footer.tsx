import Link from "next/link";
import { Graph, GithubLogo, ArrowUpRight } from "@phosphor-icons/react/dist/ssr";

export function Footer() {
  return (
    <footer className="border-t border-white/[0.08] bg-[#08090C] text-zinc-400">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8 lg:gap-12">
          {/* Col 1: Brand Info */}
          <div className="md:col-span-2 space-y-4">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-sky-500/20 bg-sky-500/10 text-sky-400">
                <Graph size={16} weight="bold" />
              </div>
              <span className="text-base font-semibold tracking-tight text-white">
                LUMINA
              </span>
            </Link>
            <p className="text-xs leading-relaxed text-zinc-400 max-w-sm">
              Visual knowledge architecture engine. Transforms complex topics into explorable concept graphs with adaptive pedagogical depth and active recall assessment.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <div className="flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.02] px-2.5 py-1 text-[11px] text-zinc-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
                <span>All systems operational</span>
              </div>
              <span className="text-[11px] text-zinc-500">MIT Open Source</span>
            </div>
          </div>

          {/* Col 2: Navigation */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-200">
              Navigation
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  Overview
                </Link>
              </li>
              <li>
                <Link href="/app" className="hover:text-white transition-colors">
                  Knowledge Studio
                </Link>
              </li>
              <li>
                <Link href="/features" className="hover:text-white transition-colors">
                  Core Features
                </Link>
              </li>
              <li>
                <Link href="/how-it-works" className="hover:text-white transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About & Science
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Capabilities */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-200">
              Capabilities
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <span className="text-zinc-400">Directed Graph Extraction</span>
              </li>
              <li>
                <span className="text-zinc-400">4-Tier Adaptive Depth</span>
              </li>
              <li>
                <span className="text-zinc-400">Relational Quiz Engine</span>
              </li>
              <li>
                <span className="text-zinc-400">Multi-Modal Audio Synthesis</span>
              </li>
              <li>
                <span className="text-zinc-400">Radial & Hierarchical DAGs</span>
              </li>
            </ul>
          </div>

          {/* Col 4: Project */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-200">
              Resources
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/docs" className="hover:text-white transition-colors">
                  API Documentation
                </Link>
              </li>
              <li>
                <a
                  href="https://github.com/SachitBabbar07/Lumina"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1 hover:text-white transition-colors"
                >
                  <GithubLogo size={13} weight="bold" />
                  <span>GitHub Repository</span>
                  <ArrowUpRight size={11} />
                </a>
              </li>
              <li>
                <span className="text-zinc-500">FastAPI + Next.js 14</span>
              </li>
              <li>
                <span className="text-zinc-500">React Flow + Dagre</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="mt-12 flex flex-col sm:flex-row items-center justify-between border-t border-white/[0.06] pt-6 text-[11px] text-zinc-500">
          <p>© 2026 LUMINA. Designed & Developed for the September AI Challenge.</p>
          <div className="flex items-center gap-4 mt-3 sm:mt-0">
            <span>Contributors: Sachit Babbar & Lovejeet Singh</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
