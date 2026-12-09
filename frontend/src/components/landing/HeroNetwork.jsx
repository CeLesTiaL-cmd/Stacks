import { motion, useReducedMotion } from "motion/react";
import { BookOpen, FileCode2, Layers, Lightbulb, Presentation } from "lucide-react";
import Avatar from "../ui/Avatar.jsx";
import { cn } from "../../lib/cn.js";

// A little network of work-type tiles around the Stacks tile (from the reference landing page).
const PATHS = ["M500 110 C420 110 350 62 240 58", "M500 112 C400 122 300 150 160 150", "M500 114 C420 152 350 215 235 215", "M500 110 C580 110 650 62 760 58", "M500 112 C600 122 700 150 840 150", "M500 114 C580 152 650 215 765 215"];
const TILES = [
  { x: 24, y: 18, icon: Lightbulb, cls: "bg-amber-100 text-amber-600 dark:bg-amber-400/20 dark:text-amber-300" },
  { x: 16, y: 47, avatar: "Ayesha Rahman" },
  { x: 23.5, y: 67, icon: BookOpen, cls: "bg-sky-100 text-sky-600 dark:bg-sky-400/20 dark:text-sky-300" },
  { x: 76, y: 18, icon: FileCode2, cls: "bg-coral-tint text-coral" },
  { x: 84, y: 47, emoji: "👀" },
  { x: 76.5, y: 67, icon: Presentation, cls: "bg-emerald-100 text-emerald-700 dark:bg-emerald-400/20 dark:text-emerald-300" },
];

export default function HeroNetwork({ className }) {
  const reduce = useReducedMotion();
  return (
    <div className={cn("relative mx-auto aspect-[1000/300] w-full max-w-4xl", className)} aria-hidden>
      <svg viewBox="0 0 1000 300" className="absolute inset-0 size-full" fill="none">
        {PATHS.map((d, i) => (
          <motion.path key={d} d={d} stroke="rgb(var(--ink) / 0.22)" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="2 6"
            initial={reduce ? false : { pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={{ duration: 1.2, delay: 0.5 + i * 0.12, ease: "easeInOut" }} />
        ))}
      </svg>
      {TILES.map((t, i) => (
        <div key={i} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${t.x}%`, top: `${t.y}%`, width: "clamp(34px, 8%, 76px)" }}>
          <motion.div initial={reduce ? false : { scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 220, damping: 16, delay: 0.35 + i * 0.1 }}>
            <div className="animate-floaty" style={{ animationDelay: `${i * 0.7}s`, animationDuration: `${6 + (i % 3)}s` }}>
              <div className={cn("flex aspect-square items-center justify-center rounded-[26%] border border-line shadow-lift", t.avatar ? "bg-raised" : t.emoji ? "bg-raised" : t.cls)}>
                {t.icon && <t.icon className="size-[48%]" strokeWidth={1.8} />}
                {t.emoji && <span className="text-[clamp(14px,3vw,28px)] leading-none">{t.emoji}</span>}
                {t.avatar && <Avatar name={t.avatar} size={48} className="!size-[78%] !text-[clamp(9px,1.6vw,16px)]" />}
              </div>
            </div>
          </motion.div>
        </div>
      ))}
      <div className="absolute left-1/2 top-[27%] -translate-x-1/2 -translate-y-1/2" style={{ width: "clamp(56px, 15%, 150px)" }}>
        <motion.div initial={reduce ? false : { scale: 0.5, opacity: 0, rotate: -8 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 180, damping: 14, delay: 0.1 }}>
          <div className="animate-floaty flex aspect-square items-center justify-center rounded-[26%] bg-accent text-accent-ink shadow-lift ring-8 ring-accent/10" style={{ animationDuration: "8s" }}>
            <Layers className="size-[46%]" strokeWidth={1.7} />
          </div>
        </motion.div>
      </div>
    </div>
  );
}
