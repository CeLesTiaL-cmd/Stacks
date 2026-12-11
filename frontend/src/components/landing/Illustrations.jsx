import { GraduationCap } from "lucide-react";

// Small hand-built illustrations for the work types (CSS only, no image files). They react to hover.

export function PaperArt() {
  return (
    <div className="group relative h-64 w-48" aria-hidden>
      <div className="absolute inset-0 -rotate-6 rounded-xl border border-line bg-raised shadow-soft transition duration-500 group-hover:-translate-x-5 group-hover:-rotate-12" />
      <div className="absolute inset-0 rotate-3 rounded-xl border border-line bg-raised shadow-soft transition duration-500 group-hover:translate-x-5 group-hover:rotate-6" />
      <div className="absolute inset-0 overflow-hidden rounded-xl border border-line bg-raised p-4 shadow-lift transition duration-500 group-hover:-translate-y-2">
        <span className="absolute end-2 top-2 rounded bg-coral-tint px-1.5 py-0.5 text-[7px] font-bold text-coral">PDF</span>
        <p className="pe-9 font-display text-[11px] font-bold leading-tight">Deep learning for crop disease detection</p>
        <p className="mt-1 text-[7px] text-muted">A. Rahman · S. Akter · IIUC</p>
        <div className="my-2 h-px bg-line" />
        <p className="text-[6px] font-bold uppercase tracking-widest text-accent-text">Abstract</p>
        <div className="mt-1.5 space-y-1">{[100, 92, 97, 68].map((w) => <span key={w} className="block h-[3px] rounded bg-line" style={{ width: `${w}%` }} />)}</div>
        <svg viewBox="0 0 120 46" className="mt-3 w-full"><g className="fill-accent/30">{[8, 30, 52, 74].map((x, i) => <rect key={x} x={x} y={42 - [18, 26, 20, 36][i]} width="14" height={[18, 26, 20, 36][i]} rx="2" className={i === 3 ? "fill-accent" : ""} />)}</g><path d="M0 44H120" className="stroke-line" /></svg>
        <p className="mt-1 text-[6px] text-muted">Fig. 1 — Accuracy by model</p>
        <div className="mt-2 space-y-1">{[100, 88, 94].map((w) => <span key={w} className="block h-[3px] rounded bg-line" style={{ width: `${w}%` }} />)}</div>
        <p className="absolute bottom-2 start-4 text-[6px] text-subtle">[1] Rahman et al., 2025</p>
      </div>
    </div>
  );
}

export function CodeArt() {
  return (
    <div className="w-72 overflow-hidden rounded-xl border border-white/10 bg-[#0f1512] shadow-lift transition duration-500 hover:-translate-y-1" aria-hidden>
      <div className="flex items-center gap-1.5 border-b border-white/10 px-3 py-2">
        {["#ff5f57", "#febc2e", "#28c840"].map((c) => <span key={c} className="size-2.5 rounded-full" style={{ background: c }} />)}
        <span className="ms-3 font-mono text-[10px] text-white/45">search.js</span>
      </div>
      <div className="space-y-0.5 p-4 font-mono text-[11px] leading-5 text-white/85">
        <div><span className="text-sky-300">function</span> <span className="text-amber-200">search</span>(query) {"{"}</div>
        <div className="ps-4"><span className="text-sky-300">const</span> hits = index.<span className="text-amber-200">match</span>(query);</div>
        <div className="ps-4"><span className="text-sky-300">return</span> rank(hits, <span className="text-emerald-300">"meaning"</span>);</div>
        <div>{"}"}</div>
        <div className="pt-1 text-white/35">{"// 3 results"}<span className="ms-1 inline-block h-3 w-1.5 animate-pulse bg-emerald-300 align-middle" /></div>
      </div>
    </div>
  );
}

export function SlidesArt() {
  return (
    <div className="group relative h-48 w-72" aria-hidden>
      <div className="absolute left-0 top-8 h-32 w-56 rounded-lg border border-line bg-amber-100 shadow-soft transition duration-500 group-hover:-translate-x-6 group-hover:-rotate-6 dark:bg-amber-400/20" />
      <div className="absolute left-8 top-4 h-32 w-56 rounded-lg border border-line bg-sky-100 shadow-soft transition duration-500 group-hover:-rotate-2 dark:bg-sky-400/20" />
      <div className="absolute left-16 top-0 h-32 w-56 rounded-lg border border-line bg-raised p-3 shadow-lift transition duration-500 group-hover:-translate-y-2 group-hover:translate-x-6 group-hover:rotate-3">
        <div className="h-2 w-24 rounded bg-ink/80" /><div className="mt-1.5 h-1.5 w-16 rounded bg-line" />
        <div className="mt-3 flex items-end justify-between">
          <div className="flex h-14 items-end gap-1.5">{[40, 70, 52, 90].map((h, i) => <span key={h} className={`w-4 rounded-t ${i === 3 ? "bg-accent" : "bg-accent/30"}`} style={{ height: `${h}%` }} />)}</div>
          <svg viewBox="0 0 36 36" className="size-14 -rotate-90"><circle cx="18" cy="18" r="14" fill="none" strokeWidth="6" className="stroke-coral-tint" /><circle cx="18" cy="18" r="14" fill="none" strokeWidth="6" strokeDasharray="58 88" className="stroke-coral" /></svg>
        </div>
      </div>
    </div>
  );
}

export function ThesisArt() {
  return (
    <div className="group relative h-56 w-44 [perspective:900px]" aria-hidden>
      <span className="absolute inset-y-1 -end-1.5 w-2.5 rounded-r bg-gradient-to-r from-raised to-line shadow-soft" />
      <div className="absolute inset-0 origin-left rounded-l-sm rounded-r-lg bg-accent text-accent-ink shadow-lift transition duration-700 [transform-style:preserve-3d] group-hover:[transform:rotateY(-24deg)]">
        <span className="absolute inset-y-0 start-0 w-3 rounded-l-sm bg-black/20" />
        <div className="p-5 ps-7">
          <span className="inline-flex size-9 items-center justify-center rounded-full bg-white/15"><GraduationCap className="size-5" /></span>
          <p className="mt-4 font-display text-[15px] font-bold leading-tight">Machine learning for rice leaf disease</p>
          <div className="mt-3 h-px w-10 bg-white/50" />
          <p className="mt-2 text-[8px] uppercase tracking-widest opacity-80">B.Sc. thesis · 2025</p>
        </div>
      </div>
    </div>
  );
}
