import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, BookMarked, Database, FileText, GraduationCap, PenLine } from "lucide-react";
import { useI18n } from "../../i18n/index.jsx";
import { BlurIn } from "../ui/Motion.jsx";
import { GitHubIcon } from "../ui/BrandIcons.jsx";

const TOOLS = [["Google Scholar", "https://scholar.google.com", GraduationCap], ["GitHub", "https://github.com", GitHubIcon], ["arXiv", "https://arxiv.org", FileText], ["Zotero", "https://www.zotero.org", BookMarked], ["Overleaf", "https://www.overleaf.com", PenLine], ["Kaggle", "https://www.kaggle.com", Database]];

/** Floating, clickable shortcuts to the sites students already use. */
export default function ToolsFloat() {
  const { t } = useI18n();
  return (
    <section className="section">
      <div className="container-x text-center">
        <BlurIn className="mx-auto max-w-xl font-display text-3xl font-bold tracking-display sm:text-4xl">{t("land.tools.title")}</BlurIn>
        <div className="mx-auto mt-10 flex max-w-3xl flex-wrap justify-center gap-4">
          {TOOLS.map(([name, href, Icon], i) => (
            <a key={name} href={href} target="_blank" rel="noopener noreferrer" className="animate-floaty inline-flex items-center gap-2.5 rounded-full border border-line bg-raised px-5 py-3 text-sm font-medium shadow-soft transition-[box-shadow,border-color] hover:border-ink/30 hover:shadow-lift hover:[animation-play-state:paused]"
              style={{ animationDelay: `${i * 0.6}s`, animationDuration: `${6 + (i % 3)}s` }}>
              <Icon className="size-4" />{name}<ArrowUpRight className="size-3.5 text-subtle" />
            </a>
          ))}
        </div>
        <Link to="/resources" className="group mt-8 inline-flex items-center gap-1.5 text-sm font-medium text-accent-text">{t("land.tools.cta")}<ArrowRight className="size-4 transition group-hover:translate-x-0.5 rtl:rotate-180" /></Link>
      </div>
    </section>
  );
}
