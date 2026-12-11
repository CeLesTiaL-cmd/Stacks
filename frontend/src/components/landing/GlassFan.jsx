// Glass-card fan: the look and hover animation are from Uiverse.io by codebykay101
// https://uiverse.io/codebykay101/ugly-lion-23  (MIT License, Copyright (c) codebykay101 (CodeByKay)). Styles live in styles/uiverse.css.
import { Link } from "react-router-dom";
import { Database, FileCode2, FileText } from "lucide-react";
import { useI18n } from "../../i18n/index.jsx";
import { cn } from "../../lib/cn.js";

const CARDS = [
  { type: "research", icon: FileText, r: -15 },
  { type: "source_code", icon: FileCode2, r: 5 },
  { type: "dataset", icon: Database, r: 25 },
];

/** Three glass cards that fan out on hover; each opens that kind of work. */
export default function GlassFan({ className }) {
  const { t } = useI18n();
  return (
    <nav className={cn("gf", className)} aria-label={t("nav.discover")}>
      {CARDS.map(({ type, icon: Icon, r }) => (
        <Link key={type} to={`/discover?type=${type}`} data-text={t(`type.${type}`)} style={{ "--r": r }} className="gf-card" aria-label={t(`type.${type}`)}>
          <Icon strokeWidth={1.5} />
        </Link>
      ))}
    </nav>
  );
}
