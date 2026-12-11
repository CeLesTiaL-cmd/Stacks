import { useRef } from "react";
import { Link } from "react-router-dom";
import { useReducedMotion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { useI18n } from "../../i18n/index.jsx";
import { cn } from "../../lib/cn.js";
import { BlurIn } from "../ui/Motion.jsx";
import Button from "../ui/Button.jsx";
import DataTableCard from "./DataTableCard.jsx";
import FolderNotes from "./FolderNotes.jsx";
import { CodeArt, PaperArt, SlidesArt, ThesisArt } from "./Illustrations.jsx";

const TILES = [["research", PaperArt], ["source_code", CodeArt], ["dataset", DataTableCard], ["notes", FolderNotes], ["ppt", SlidesArt], ["thesis", ThesisArt]];

function Tile({ type, Art, i }) {
  const { t } = useI18n();
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const move = (e) => {
    if (reduce || e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    ref.current.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg)`;
  };
  const leave = () => { if (ref.current) ref.current.style.transform = ""; };
  return (
    <div className={cn("shrink-0 basis-[86%] snap-center sm:basis-[56%] lg:basis-auto", i % 3 === 1 && "lg:translate-y-10")}>
      <div ref={ref} onPointerMove={move} onPointerLeave={leave} className="rounded-3xl border border-line bg-raised shadow-soft transition-[box-shadow,transform] duration-200 hover:shadow-lift">
        <div className="flex min-h-[25rem] items-center justify-center overflow-hidden rounded-t-3xl bg-surface/70">
          <div className="animate-floaty" style={{ animationDelay: `${i * 0.8}s`, animationDuration: `${7 + (i % 3)}s` }}><Art /></div>
        </div>
        <div className="flex items-center justify-between px-5 py-4">
          <span className="font-display text-lg font-semibold tracking-display">{t(`type.${type}`)}</span>
          <Link to={`/discover?type=${type}`} className="group inline-flex items-center gap-1 text-sm font-medium text-accent-text">{t("land.browse")}<ArrowRight className="size-4 transition group-hover:translate-x-0.5 rtl:rotate-180" /></Link>
        </div>
      </div>
    </div>
  );
}

/** One illustrated, floating card per kind of work. Swipe on phones, a staggered grid on large screens. */
export default function Showcase() {
  const { t } = useI18n();
  return (
    <section className="section overflow-hidden">
      <div className="container-x">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <BlurIn className="font-display text-4xl font-bold leading-tight tracking-display sm:text-5xl">{t("land.s2.title")}</BlurIn>
          <div className="mt-6 flex justify-center"><Button to="/discover" iconEnd={<ArrowRight className="size-4 rtl:rotate-180" />}>{t("land.s2.cta")}</Button></div>
        </div>
        <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-6 lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-6 lg:overflow-visible lg:px-0 lg:pb-14">
          {TILES.map(([type, Art], i) => <Tile key={type} type={type} Art={Art} i={i} />)}
        </div>
      </div>
    </section>
  );
}
