import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowRight, Layers } from "lucide-react";
import { useI18n } from "../../i18n/index.jsx";
import { TONE, TYPE_ICON, TYPE_TONE } from "../../lib/fileTypes.js";
import { cn } from "../../lib/cn.js";
import { BlurIn } from "../ui/Motion.jsx";
import Button from "../ui/Button.jsx";

const LEFT = ["research", "notes", "dataset"];
const RIGHT = ["thesis", "source_code", "ppt"];

function TypeCard({ type, rot }) {
  const { t } = useI18n();
  const tone = TONE[TYPE_TONE[type]]; const Icon = TYPE_ICON[type];
  return (
    <Link to={`/discover?type=${type}`} style={{ transform: `rotate(${rot}deg)` }} className="group block rounded-3xl border border-line bg-raised p-3 shadow-soft transition duration-300 hover:-translate-y-1 hover:rotate-0 hover:shadow-lift">
      <div className={cn("flex aspect-[4/3] items-center justify-center rounded-2xl", tone.bg)}><Icon className={cn("size-10 transition duration-500 group-hover:scale-110", tone.text)} strokeWidth={1.5} /></div>
      <p className="mt-3 truncate px-1 font-display text-sm font-semibold">{t(`type.${type}`)}</p>
      <div className="mt-1.5 space-y-1.5 px-1 pb-1"><span className="block h-1.5 w-4/5 rounded bg-line" /><span className="block h-1.5 w-1/2 rounded bg-line" /></div>
    </Link>
  );
}

/** Work-type cards drifting at different speeds around a centred call to action. */
export default function FloatingCards() {
  const { t } = useI18n();
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const yL = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [70, -70]);
  const yR = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [-30, 60]);
  return (
    <section ref={ref} className="section overflow-hidden">
      <div className="container-x">
        <div className="mx-auto grid grid-cols-1 items-center gap-10 lg:grid-cols-[1fr_minmax(0,28rem)_1fr]">
          <motion.div style={{ y: yL }} className="hidden grid-cols-1 gap-4 lg:grid">{LEFT.map((ty, i) => <div key={ty} className={i === 1 ? "ms-10" : ""}><TypeCard type={ty} rot={[-4, 3, -2][i]} /></div>)}</motion.div>
          <div className="text-center">
            <span className="mx-auto mb-5 inline-flex size-14 items-center justify-center rounded-2xl bg-accent-tint text-accent-text shadow-soft"><Layers className="size-6" /></span>
            <BlurIn className="font-display text-4xl font-bold leading-tight tracking-display sm:text-5xl">{t("land.s2.title")}</BlurIn>
            <p className="mx-auto mt-4 max-w-md text-muted">{t("land.s2.sub")}</p>
            <div className="mt-7 flex justify-center"><Button to="/discover" iconEnd={<ArrowRight className="size-4 rtl:rotate-180" />}>{t("land.s2.cta")}</Button></div>
          </div>
          <motion.div style={{ y: yR }} className="hidden grid-cols-1 gap-4 lg:grid">{RIGHT.map((ty, i) => <div key={ty} className={i === 0 ? "me-10" : ""}><TypeCard type={ty} rot={[3, -3, 2][i]} /></div>)}</motion.div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:hidden">{[...LEFT, ...RIGHT].map((ty) => <TypeCard key={ty} type={ty} rot={0} />)}</div>
        </div>
      </div>
    </section>
  );
}
