import { CheckCircle2, Clock, Globe, Lock, Quote } from "lucide-react";
import { useI18n } from "../../i18n/index.jsx";
import { cn } from "../../lib/cn.js";
import { BlurIn, CountUp, Reveal } from "../ui/Motion.jsx";
import Avatar from "../ui/Avatar.jsx";

function Card({ className, title, text, children, delay = 0 }) {
  return (
    <Reveal delay={delay} className={cn("md:col-span-2", className)}>
      <div className="flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-raised p-4 shadow-soft transition duration-300 hover:-translate-y-0.5 hover:shadow-lift">
        <div className="relative flex min-h-40 flex-1 items-center justify-center overflow-hidden rounded-2xl bg-surface p-4">{children}</div>
        <h3 className="mt-4 px-1 font-display text-lg font-semibold tracking-display">{title}</h3>
        <p className="mt-1 px-1 pb-1 text-sm text-muted">{text}</p>
      </div>
    </Reveal>
  );
}

const Bars = () => (
  <div className="flex h-28 w-full max-w-[16rem] items-end gap-2">
    {[38, 62, 48, 80, 58, 92].map((h, i) => <span key={i} className={cn("flex-1 rounded-t-lg", i === 5 ? "bg-accent" : "bg-accent/30")} style={{ height: `${h}%` }} />)}
  </div>
);

/** "Built for everyone" — a bento grid of small illustrated cards (students, teachers, researchers, departments, everyone). */
export default function Bento({ stats }) {
  const { t, n } = useI18n();
  return (
    <section className="section border-y border-line bg-surface/60">
      <div className="container-x">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <BlurIn className="font-display text-4xl font-bold tracking-display sm:text-5xl">{t("land.b.title")}</BlurIn>
          <p className="mt-3 text-muted">{t("land.b.sub")}</p>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-6">
          <Card className="md:col-span-3" title={t("land.b1.t")} text={t("land.b1.d")}><Bars /></Card>
          <Card className="md:col-span-3" delay={0.08} title={t("land.b2.t")} text={t("land.b2.d")}>
            <ul className="w-full max-w-xs space-y-2">
              {[[CheckCircle2, "vis.public", "text-accent-text"], [Clock, "status.pending", "text-warn"], [Lock, "vis.protected", "text-tone-lilac"]].map(([Icon, k, c], i) => (
                <li key={i} className="flex items-center gap-3 rounded-xl border border-line bg-raised px-3 py-2 text-sm shadow-soft"><Icon className={cn("size-4", c)} /><span className="flex-1 truncate">{t(k)}</span><span className="h-1.5 w-10 rounded bg-line" /></li>
              ))}
            </ul>
          </Card>
          <Card title={t("land.b3.t")} text={t("land.b3.d")} delay={0.04}>
            <div className="w-full max-w-[15rem] rounded-xl border border-line bg-raised p-3 font-mono text-[11px] leading-relaxed shadow-soft">
              <Quote className="mb-1 size-3.5 text-accent-text" />
              <p className="text-muted">Rahman, A. (2025). Crop disease detection. Stacks.</p>
              <div className="mt-2 flex gap-1.5"><span className="rounded-full bg-accent-tint px-2 py-0.5 text-accent-text">APA</span><span className="rounded-full bg-surface px-2 py-0.5">BibTeX</span><span className="rounded-full bg-surface px-2 py-0.5">DOI</span></div>
            </div>
          </Card>
          <Card title={t("land.b4.t")} text={t("land.b4.d")} delay={0.08}>
            <div className="grid w-full max-w-[15rem] grid-cols-2 gap-2">
              {[[stats?.uploads, t("stat.uploads")], [stats?.authors, t("stat.authors")], [stats?.universities, t("stat.universities")], [stats?.downloads, t("stat.downloads")]].map(([v, l], i) => (
                <div key={i} className="rounded-xl border border-line bg-raised px-3 py-2 shadow-soft"><p className="font-display text-xl font-bold tabular-nums">{v != null ? <CountUp value={v} format={n} /> : "—"}</p><p className="truncate text-[11px] text-muted">{l}</p></div>
              ))}
            </div>
          </Card>
          <Card title={t("land.b5.t")} text={t("land.b5.d")} delay={0.12}>
            <div className="flex flex-col items-center gap-3">
              <div className="flex -space-x-3">{["Ayesha R", "Tanvir H", "Sumaiya K", "Rahim U", "Nusrat J"].map((nm) => <Avatar key={nm} name={nm} size={44} className="ring-4 ring-surface" />)}</div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-raised px-3 py-1 text-xs shadow-soft"><Globe className="size-3.5 text-accent-text" />6 languages</span>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}
