import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useI18n } from "../../i18n/index.jsx";
import { cn } from "../../lib/cn.js";
import { BlurIn } from "../ui/Motion.jsx";
import { GitHubIcon } from "../ui/BrandIcons.jsx";
import Button from "../ui/Button.jsx";

// Trusted free sources (the same ones as the Resource Hub). Tiles use simple monograms, not brand logos.
const TOOLS = [
  { name: "Zotero", mono: "Z", desc: "land.tool.zotero", cls: "bg-coral-tint text-coral" },
  { name: "Google Scholar", mono: "Sc", desc: "land.tool.scholar", cls: "bg-sky-100 text-sky-700 dark:bg-sky-400/20 dark:text-sky-300" },
  { name: "GitHub", icon: GitHubIcon, desc: "land.tool.github", cls: "bg-ink text-canvas" },
  { name: "arXiv", mono: "arXiv", desc: "land.tool.arxiv", cls: "bg-amber-100 text-amber-700 dark:bg-amber-400/20 dark:text-amber-300" },
  { name: "Overleaf", mono: "Ov", desc: "land.tool.overleaf", cls: "bg-emerald-100 text-emerald-700 dark:bg-emerald-400/20 dark:text-emerald-300" },
];

/** Tiles fanned out in an arc; hover or tap one to read about it. */
export default function ToolsFan() {
  const { t } = useI18n();
  const [active, setActive] = useState(2);
  const cur = TOOLS[active];
  return (
    <section className="section overflow-hidden">
      <div className="container-x">
        <div className="mx-auto max-w-5xl rounded-[2rem] border border-line bg-raised px-4 py-12 shadow-soft sm:px-10 sm:py-16">
          <div className="mx-auto max-w-xl text-center">
            <span className="mx-auto mb-4 inline-flex size-10 items-center justify-center rounded-xl bg-coral-tint text-coral"><ArrowRight className="size-5 -rotate-45 rtl:rotate-[225deg]" /></span>
            <BlurIn className="font-display text-3xl font-bold tracking-display sm:text-4xl">{t("land.tools.title")}</BlurIn>
            <p className="mt-3 text-muted">{t("land.tools.sub")}</p>
          </div>
          <div className="relative mx-auto mt-10 h-40 w-full max-w-xl sm:h-48 [--dx:62px] sm:[--dx:104px]" role="group" aria-label={t("land.tools.title")}>
            {TOOLS.map((tool, i) => {
              const k = i - 2; const Icon = tool.icon;
              return (
                <button key={tool.name} onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} onClick={() => setActive(i)} aria-pressed={active === i} aria-label={tool.name}
                  className={cn("absolute left-1/2 top-4 flex size-[4.25rem] items-center justify-center rounded-2xl border border-line font-display text-lg font-bold shadow-soft transition duration-300 sm:size-24 sm:text-2xl", tool.cls, active === i && "z-10 scale-110 shadow-lift ring-4 ring-accent/20")}
                  style={{ "--k": k, transform: `translate(-50%, 0) translate(calc(var(--k) * var(--dx)), calc(var(--k) * var(--k) * 12px)) rotate(calc(var(--k) * 11deg))${active === i ? " scale(1.1)" : ""}` }}>
                  {Icon ? <Icon className="size-8 sm:size-10" /> : <span className={tool.mono.length > 3 ? "text-base sm:text-xl" : ""}>{tool.mono}</span>}
                </button>
              );
            })}
          </div>
          <div className="mt-6 text-center" aria-live="polite">
            <p className="font-display text-xl font-semibold">{cur.name}</p>
            <p className="mx-auto mt-1 max-w-sm text-sm text-muted">{t(cur.desc)}</p>
            <Button to="/resources" variant="secondary" size="sm" className="mt-5" iconEnd={<ArrowRight className="size-4 rtl:rotate-180" />}>{t("land.tools.cta")}</Button>
          </div>
        </div>
      </div>
    </section>
  );
}
