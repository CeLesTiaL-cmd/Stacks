import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Building2, Globe, Lock, Search, Upload as UploadIcon, Trophy } from "lucide-react";
import { cachedGet, peek, swrGet } from "../api/client.js";
import { useI18n } from "../i18n/index.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { TONE } from "../lib/fileTypes.js";
import { cn } from "../lib/cn.js";
import Button from "../components/ui/Button.jsx";
import Avatar from "../components/ui/Avatar.jsx";
import { CardSkeleton, EmptyState } from "../components/ui/feedback.jsx";
import { BlurIn, Magnetic, Reveal } from "../components/ui/Motion.jsx";
import ContentCard from "../components/ContentCard.jsx";
import HeroNetwork from "../components/landing/HeroNetwork.jsx";
import GlassFan from "../components/landing/GlassFan.jsx";
import Showcase from "../components/landing/Showcase.jsx";
import Bento from "../components/landing/Bento.jsx";
import ToolsFloat from "../components/landing/ToolsFloat.jsx";
import Appreciation from "../components/landing/Appreciation.jsx";

function SectionHead({ title, to, cta }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <BlurIn className="font-display text-3xl font-bold tracking-display sm:text-4xl">{title}</BlurIn>
      {to && <Link to={to} className="group inline-flex items-center gap-1.5 text-sm font-medium text-accent-text">{cta}<ArrowRight className="size-4 transition group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" /></Link>}
    </div>
  );
}
function Grid({ items, loading, empty }) {
  if (loading) return <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <CardSkeleton key={i} />)}</div>;
  if (!items.length) return empty;
  return <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">{items.map((it, i) => <Reveal key={it._id} delay={i * 0.05}><ContentCard item={it} /></Reveal>)}</div>;
}

export default function Home() {
  const { t, n } = useI18n();
  const { firebaseUser } = useAuth();
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [ph, setPh] = useState(0);
  const RECENT = { sort: "recent", limit: 8 };
  const [data, setData] = useState(() => ({
    stats: peek("/api/stats") || null, featured: peek("/api/stats/featured") || [], trending: peek("/api/content/leaderboard", { limit: 4 }) || [],
    recent: peek("/api/content", RECENT)?.items || [], authors: peek("/api/users/leaderboard", { limit: 5 }) || [],
  }));
  const [loading, setLoading] = useState(() => !peek("/api/content", RECENT));
  const [feed, setFeed] = useState([]);
  useEffect(() => { if (firebaseUser) cachedGet("/api/feed", { params: { limit: 4 }, ttl: 30000 }).then((r) => setFeed(r.items || [])).catch(() => {}); else setFeed([]); }, [firebaseUser]);

  useEffect(() => {
    let alive = true;
    Promise.allSettled([
      cachedGet("/api/stats", { ttl: 120000 }), cachedGet("/api/stats/featured", { ttl: 120000 }), cachedGet("/api/content/leaderboard", { params: { limit: 4 }, ttl: 120000 }),
      swrGet("/api/content", { params: RECENT, ttl: 20000 }), cachedGet("/api/users/leaderboard", { params: { limit: 5 }, ttl: 120000 }),
    ]).then(([s, f, tr, r, a]) => {
      if (!alive) return;
      setData({ stats: s.value || null, featured: f.value || [], trending: tr.value || [], recent: r.value?.items || [], authors: a.value || [] });
      setLoading(false);
    });
    return () => { alive = false; };
  }, []);
  useEffect(() => { const id = setInterval(() => setPh((p) => (p + 1) % 3), 3200); return () => clearInterval(id); }, []);

  const submit = (e) => { e.preventDefault(); navigate(q.trim() ? `/discover?q=${encodeURIComponent(q.trim())}` : "/discover"); };
  const tiers = [{ icon: Globe, k: "public", tone: "sky" }, { icon: Building2, k: "institutional", tone: "mint" }, { icon: Lock, k: "protected", tone: "lilac" }];

  return (
    <>
      {/* ---------------- Hero: drifting colour, node network, headline, magnetic search, glass cards ---------------- */}
      <section className="relative isolate overflow-hidden">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <span className="hero-blob a -left-24 top-20 size-72 bg-accent/60" />
          <span className="hero-blob b -right-20 top-40 size-80 bg-coral/50" />
          <span className="hero-blob a left-1/3 top-[28rem] size-64 bg-tone-sky/50" />
        </div>
        <div className="container-x pt-8 sm:pt-12">
          <HeroNetwork />
          <div className="mx-auto -mt-1 max-w-3xl pb-10 text-center sm:pb-16">
            <h1 className="font-display text-[2.5rem] font-extrabold leading-[1.04] tracking-display sm:text-6xl lg:text-7xl">{t("hero.title1")} <span className="text-accent-text">{t("hero.title2")}</span></h1>
            <form onSubmit={submit} role="search" className="mx-auto mt-8 flex max-w-xl items-center gap-2 rounded-full border border-line bg-raised p-1.5 ps-5 text-start shadow-soft transition focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/25">
              <Search className="size-5 shrink-0 text-subtle" />
              <input value={q} onChange={(e) => setQ(e.target.value)} type="search" placeholder={t(`hero.ph${ph + 1}`)} aria-label={t("nav.search")} className="h-11 min-w-0 flex-1 bg-transparent text-ink placeholder:text-subtle focus:outline-none" />
              <Magnetic><Button type="submit">{t("hero.search")}</Button></Magnetic>
            </form>
            <GlassFan className="mt-6 sm:mt-8" />
          </div>
        </div>
      </section>

      <Showcase />

      {feed.length > 0 && (
        <section className="pb-14"><div className="container-x"><SectionHead title={t("feed.title")} /><Grid items={feed} loading={false} empty={null} /></div></section>
      )}
      {(loading || data.featured.length > 0) && (
        <section className="pb-14"><div className="container-x"><SectionHead title={t("home.featured")} /><Grid items={data.featured.slice(0, 4)} loading={loading} empty={null} /></div></section>
      )}
      <section className="section border-y border-line bg-surface/60"><div className="container-x">
        <SectionHead title={t("home.trending")} to="/leaderboard" cta={t("home.viewAll")} />
        <Grid items={data.trending} loading={loading} empty={<EmptyState icon={Trophy} title={t("home.noStars")} text={t("home.noStarsText")} />} />
      </div></section>
      <section className="section"><div className="container-x">
        <SectionHead title={t("home.recent")} to="/discover" cta={t("home.browseAll")} />
        <Grid items={data.recent} loading={loading} empty={<EmptyState icon={UploadIcon} title={t("home.emptyTitle")} text={t("home.emptyText")} action={<Button to="/upload">{t("nav.upload")}</Button>} />} />
      </div></section>

      <Bento stats={data.stats} />

      <section className="section"><div className="container-x grid grid-cols-1 gap-12 lg:grid-cols-[0.8fr_1.2fr]">
        <BlurIn className="font-display text-3xl font-bold tracking-display sm:text-4xl">{t("tier.title")}</BlurIn>
        <ul className="space-y-5">
          {tiers.map(({ icon: Icon, k, tone }, i) => (
            <Reveal key={k} delay={i * 0.08}><li className="flex gap-4">
              <span className={cn("inline-flex size-12 shrink-0 items-center justify-center rounded-full border-[3px] border-ink", TONE[tone].bg)}><Icon className="size-5" /></span>
              <div className="min-w-0"><h3 className="font-display text-xl font-semibold tracking-display">{t(`vis.${k}`)}</h3><p className="mt-1 text-muted">{t(`vis.${k}.d`)}</p></div>
            </li></Reveal>
          ))}
        </ul>
      </div></section>

      <ToolsFloat />

      {data.authors.length > 0 && (
        <section className="pb-14"><div className="container-x">
          <SectionHead title={t("home.authors")} to="/leaderboard" cta={t("home.viewAll")} />
          <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {data.authors.map((u, i) => (
              <li key={u._id}><Link to={`/profile/${u._id}`} className="flex items-center gap-3 rounded-2xl border border-line bg-raised p-3 transition hover:border-ink/30 hover:shadow-soft">
                <span className="font-mono text-sm text-subtle">{n(i + 1)}</span><Avatar src={u.avatarUrl} name={u.name} size={40} />
                <span className="min-w-0"><span className="block truncate text-sm font-medium">{u.name}</span><span className="block text-xs tabular-nums text-muted">★ {n(u.stats?.starsReceived ?? 0)}</span></span>
              </Link></li>
            ))}
          </ol>
        </div></section>
      )}

      <Appreciation />

      <section className="pb-6"><div className="container-x"><Reveal>
        <div className="rounded-3xl bg-ink px-6 py-12 text-center text-canvas sm:px-12 sm:py-16">
          <h2 className="mx-auto max-w-2xl font-display text-3xl font-bold tracking-display sm:text-5xl">{t("cta.title")}</h2>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button to={firebaseUser ? "/upload" : "/register"} size="lg" className="!bg-accent !text-accent-ink" iconEnd={<ArrowRight className="size-4 rtl:rotate-180" />}>{firebaseUser ? t("nav.upload") : t("cta.join")}</Button>
            <Button to="/discover" size="lg" variant="ghost" className="!text-canvas hover:!bg-canvas/10">{t("nav.discover")}</Button>
          </div>
        </div>
      </Reveal></div></section>
    </>
  );
}
