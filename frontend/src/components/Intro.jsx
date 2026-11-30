import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useI18n } from "../i18n/index.jsx";
import { useScrollLock } from "../lib/useScrollLock.js";
import { LogoMark } from "./visuals/Logo.jsx";

// Little line-art glyphs for the blocks (paper, code, data, star, bookmark…) — a nod to the kinds of work on Stacks.
const G = {
  lines: <><path d="M6 8h12M6 12h12M6 16h7" /></>,
  dot: <circle cx="12" cy="12" r="2.2" fill="currentColor" />,
  check: <path d="M6.5 12.5l3.5 3.5 7.5-8" />,
  hash: <path d="M9.5 5l-1.5 14M16 5l-1.5 14M5 9.5h14M5 14.5h14" />,
  plus: <path d="M12 6v12M6 12h12" />,
  star: <path d="M12 5.5l2 4.2 4.6.6-3.4 3.2.9 4.6-4.1-2.3-4.1 2.3.9-4.6-3.4-3.2 4.6-.6z" />,
  play: <path d="M9 7l8 5-8 5z" />,
  bookmark: <path d="M8 5.5h8v13l-4-3-4 3z" />,
  code: <path d="M10 8l-4 4 4 4M14 8l4 4-4 4" />,
};
const KINDS = Object.keys(G);
const CELL = 44;

function buildBlocks() {
  const out = [];
  for (let gx = -4; gx <= 3; gx += 1) {
    for (let gy = -3; gy <= 2; gy += 1) {
      if (gx >= -1 && gx <= 0 && gy >= -1 && gy <= 0) continue; // the centre card lives here
      const x = (gx + 0.5) * CELL, y = (gy + 0.5) * CELL, d = Math.hypot(gx + 0.5, gy + 0.5);
      if (d > 3.7 || (gx * 7 + gy * 13 + 40) % 3 === 0) continue;
      const n = Math.abs(gx * 5 + gy * 3);
      out.push({ x, y, d, kind: KINDS[n % KINDS.length], filled: n % 4 === 0, ghost: d > 3 });
    }
  }
  return out;
}

function Block({ b, phase }) {
  const out = phase === 1;
  return (
    <motion.span
      className="absolute left-1/2 top-1/2 -ml-[17px] -mt-[17px] flex size-[34px] items-center justify-center rounded-[10px] border-[3px]"
      style={{ borderColor: b.ghost ? "rgb(var(--line))" : "rgb(var(--ink))", background: b.filled && !b.ghost ? "rgb(var(--ink))" : "transparent", color: b.filled && !b.ghost ? "rgb(var(--canvas))" : "rgb(var(--ink))" }}
      initial={{ x: 0, y: 0, scale: 0, opacity: 0 }}
      animate={out ? { x: b.x, y: b.y, scale: 1, opacity: b.ghost ? 0.7 : 1 } : { x: 0, y: 0, scale: 0, opacity: 0 }}
      transition={{ duration: out ? 0.55 : 0.4, delay: out ? b.d * 0.07 : b.d * 0.02, ease: [0.22, 1, 0.36, 1] }}
      aria-hidden
    >
      {!b.ghost && <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">{G[b.kind]}</svg>}
    </motion.span>
  );
}

/** A short logo intro, shown once per browser session on the home page. Click, tap, Esc or "Skip" ends it. */
export default function Intro() {
  const { t } = useI18n();
  const reduce = useReducedMotion();
  const { pathname } = useLocation();
  const [show, setShow] = useState(() => {
    try {
      const seen = sessionStorage.getItem("stacks-intro") || localStorage.getItem("stacks-no-intro");
      return !seen && pathname === "/";
    } catch { return false; }
  });
  const [phase, setPhase] = useState(0); // 0 card · 1 blocks bloom · 2 collapse + logo · 3 name
  const blocks = useMemo(buildBlocks, []);
  useScrollLock(show);

  const done = () => { try { sessionStorage.setItem("stacks-intro", "1"); } catch { /* ignore */ } setShow(false); };

  useEffect(() => { if (!show && !sessionStorage.getItem("stacks-intro")) { try { sessionStorage.setItem("stacks-intro", "1"); } catch { /* ignore */ } } }, [show]);
  useEffect(() => { if (reduce && show) done(); }, [reduce]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!show) return undefined;
    const timers = [setTimeout(() => setPhase(1), 450), setTimeout(() => setPhase(2), 1750), setTimeout(() => setPhase(3), 2250), setTimeout(done, 3300)];
    const onKey = (e) => { if (e.key === "Escape" || e.key === "Enter") done(); };
    window.addEventListener("keydown", onKey);
    return () => { timers.forEach(clearTimeout); window.removeEventListener("keydown", onKey); };
  }, [show]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="intro" role="dialog" aria-label="Stacks" onClick={done}
          className="fixed inset-0 z-[300] flex cursor-pointer flex-col items-center justify-center bg-canvas"
          initial={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.45 }}
        >
          <div className="relative h-[300px] w-[300px] scale-[0.82] sm:scale-100" style={{ color: "rgb(var(--ink))" }}>
            {/* centre card: a "document" that draws itself */}
            <motion.div
              className="absolute left-1/2 top-1/2 -ml-[40px] -mt-[40px] flex size-[80px] flex-col justify-center gap-2 rounded-[18px] border-[4px] border-ink px-3.5"
              initial={{ scale: 0.4, opacity: 0 }}
              animate={phase < 2 ? { scale: 1, opacity: 1 } : { scale: 0.4, opacity: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="h-[4px] w-full rounded-full bg-ink" /><span className="h-[4px] w-4/5 rounded-full bg-ink" /><span className="h-[4px] w-3/5 rounded-full bg-ink" />
            </motion.div>

            {blocks.map((b, i) => <Block key={i} b={b} phase={phase} />)}

            {/* the blocks fold into the Stacks mark */}
            <motion.div className="absolute left-1/2 top-1/2 -ml-[40px] -mt-[40px]" initial={{ scale: 0.3, opacity: 0, rotate: -12 }}
              animate={phase >= 2 ? { scale: 1, opacity: 1, rotate: 0 } : { scale: 0.3, opacity: 0, rotate: -12 }} transition={{ type: "spring", stiffness: 220, damping: 16 }}>
              <LogoMark className="size-[80px]" />
            </motion.div>
          </div>

          <motion.div className="mt-2 text-center" initial={{ opacity: 0, y: 12 }} animate={phase >= 3 ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }} transition={{ duration: 0.45, ease: "easeOut" }}>
            <p className="font-display text-5xl font-extrabold tracking-display text-ink">Stacks</p>
            <p className="mt-1 font-mono text-xs uppercase tracking-[0.16em] text-accent-text">{t("hero.eyebrow")}</p>
          </motion.div>

          <button onClick={(e) => { e.stopPropagation(); done(); }} className="absolute bottom-[max(1.5rem,env(safe-area-inset-bottom))] rounded-full px-4 py-2 text-sm text-muted transition hover:text-ink">{t("intro.skip")}</button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
