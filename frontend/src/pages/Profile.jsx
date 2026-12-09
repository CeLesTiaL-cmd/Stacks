import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { BadgeCheck, ExternalLink, Lock } from "lucide-react";
import api from "../api/client.js";
import { useI18n } from "../i18n/index.jsx";
import { optimizedImage } from "../lib/cloud.js";
import ContentCard from "../components/ContentCard.jsx";
import Avatar from "../components/ui/Avatar.jsx";
import { CodeforcesIcon, FacebookIcon, GitHubIcon, LinkedInIcon } from "../components/ui/BrandIcons.jsx";
import { Badge, EmptyState, PageSkeleton } from "../components/ui/feedback.jsx";
import FollowButton from "../components/FollowButton.jsx";

const SOCIAL = [["facebook", "Facebook", FacebookIcon], ["github", "GitHub", GitHubIcon], ["linkedin", "LinkedIn", LinkedInIcon], ["codeforces", "Codeforces", CodeforcesIcon]];

export default function Profile() {
  const { id } = useParams();
  const { t, n } = useI18n();
  const [data, setData] = useState(null);
  const [social, setSocial] = useState({});
  const [error, setError] = useState(null);
  useEffect(() => {
    setData(null); setError(null); setSocial({});
    api.get(`/api/users/${id}`).then((r) => setData(r.data)).catch((e) => setError(e.response?.status || 500));
    api.get(`/api/users/${id}/links`).then((r) => setSocial(r.data)).catch(() => {}); // in parallel, never blocks the page
  }, [id]);

  if (error) return <div className="container-x py-24"><EmptyState icon={Lock} title={error === 403 ? t("profile.private") : t("profile.notFound")} action={<Link to="/discover" className="text-accent-text underline">{t("nav.discover")}</Link>} /></div>;
  if (!data) return <PageSkeleton />;
  const { profile, uploads = [] } = data;
  if (!profile) return <div className="container-x py-24"><EmptyState icon={Lock} title={t("profile.notFound")} /></div>;
  const buttons = SOCIAL.map(([k, label, Icon]) => [k, label, Icon, social[k] || (k === "github" || k === "linkedin" ? profile[k] : "")]).filter(([, , , href]) => /^https?:\/\//.test(href || ""));
  const stats = profile.stats && [[t("stat.uploads"), profile.stats.uploadsCount], [t("stat.stars"), profile.stats.starsReceived], [t("stat.downloads"), profile.stats.downloadsReceived], [t("stat.followers"), profile.stats.followersCount]];

  return (
    <div>
      {profile.coverUrl
        ? <div className="h-36 overflow-hidden border-b border-line bg-surface sm:h-52"><img src={optimizedImage(profile.coverUrl, 1600)} alt="" decoding="async" className="size-full object-cover" /></div>
        : <div className="grid-paper h-36 border-b border-line bg-accent-tint/50 sm:h-52" />}
      <div className="container-x -mt-12 pb-16 sm:-mt-16">
        <Avatar src={profile.avatarUrl} name={profile.name} size={104} className="border-4 border-canvas" />
        <div className="mt-4 flex flex-wrap items-center gap-2"><h1 className="font-display text-3xl font-bold tracking-display sm:text-4xl">{profile.name}</h1>{profile.isInstitutionalVerified && <Badge tone="accent" icon={BadgeCheck}>{profile.institution}</Badge>}</div>
        <div className="mt-3"><FollowButton userId={profile._id} /></div>
        <p className="mt-3 text-muted">{[profile.degree, profile.department, profile.university].filter(Boolean).join(" · ")}</p>
        {profile.bio && <p className="mt-3 max-w-2xl whitespace-pre-line break-words">{profile.bio}</p>}
        {(buttons.length > 0 || profile.website) && (
          <div className="mt-5 flex flex-wrap gap-2.5">
            {buttons.map(([k, label, Icon, href]) => (
              <a key={k} href={href} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex items-center gap-2 rounded-full border border-line bg-raised px-4 py-2 text-sm font-medium transition hover:-translate-y-0.5 hover:border-ink/40 hover:shadow-soft"><Icon className="size-4" />{label}</a>
            ))}
            {/^https?:\/\//.test(profile.website || "") && <a href={profile.website} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex items-center gap-2 rounded-full border border-line bg-raised px-4 py-2 text-sm font-medium transition hover:-translate-y-0.5 hover:border-ink/40 hover:shadow-soft"><ExternalLink className="size-4" />{t("profile.website")}</a>}
          </div>
        )}
        {stats && <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">{stats.map(([label, value]) => <div key={label} className="rounded-2xl border border-line bg-raised px-4 py-3"><dd className="font-display text-2xl font-bold tabular-nums">{n(value ?? 0)}</dd><dt className="text-xs text-muted">{label}</dt></div>)}</dl>}
        <h2 className="mb-5 mt-12 font-display text-2xl font-semibold tracking-display">{t("profile.uploads")}</h2>
        {uploads.length === 0 ? <EmptyState title={t("profile.noUploads")} /> : <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">{uploads.map((u) => <ContentCard key={u._id} item={u} />)}</div>}
      </div>
    </div>
  );
}
