import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useI18n } from "../i18n/index.jsx";
import Logo from "./visuals/Logo.jsx";
import BigWordmark from "./landing/BigWordmark.jsx";

export default function Footer() {
  const { t } = useI18n();
  const { firebaseUser } = useAuth();
  const col = "flex flex-col gap-2.5 text-sm text-muted [&_a:hover]:text-ink";
  const head = "mb-1 font-mono text-xs uppercase tracking-[0.14em] text-subtle";
  return (
    <footer className="mt-10 px-3 pb-0 sm:px-4">
      <div className="mx-auto max-w-7xl overflow-hidden rounded-t-[2rem] border border-b-0 border-line bg-raised">
        <div className="grid grid-cols-1 gap-10 px-6 py-12 sm:grid-cols-2 sm:px-10 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div className="max-w-sm"><Logo /><p className="mt-3 text-sm text-muted">{t("footer.tagline")}</p></div>
          <nav className={col} aria-label={t("footer.explore")}><p className={head}>{t("footer.explore")}</p><Link to="/discover">{t("nav.discover")}</Link><Link to="/leaderboard">{t("nav.leaderboard")}</Link><Link to="/resources">{t("nav.resources")}</Link></nav>
          <nav className={col} aria-label={t("footer.account")}><p className={head}>{t("footer.account")}</p>{firebaseUser ? (<><Link to="/dashboard">{t("nav.dashboard")}</Link><Link to="/upload">{t("nav.upload")}</Link><Link to="/messages">{t("msg.title")}</Link></>) : (<><Link to="/login">{t("nav.signin")}</Link><Link to="/register">{t("nav.join")}</Link></>)}</nav>
          <div className={col}><p className={head}>Stacks</p><p>© {new Date().getFullYear()} Stacks.</p><p>{t("footer.rights")}</p></div>
        </div>
        <BigWordmark />
      </div>
    </footer>
  );
}
