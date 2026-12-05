import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Bell } from "lucide-react";
import api from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useI18n } from "../i18n/index.jsx";
import { cn } from "../lib/cn.js";
import { timeAgo } from "../lib/format.js";
import { notifLink, notifText } from "../lib/notifText.js";
import Avatar from "./ui/Avatar.jsx";
import Popover from "./ui/Popover.jsx";
import { LogoMark } from "./visuals/Logo.jsx";

export function NotificationItem({ n, onClick }) {
  const { t, locale } = useI18n();
  const staff = n.actorName?.startsWith("Stacks ");
  return (
    <Link to={notifLink(n)} onClick={onClick} className={cn("flex gap-3 rounded-xl px-3 py-2.5 transition hover:bg-surface", !n.readAt && "bg-accent-tint/50")}>
      {staff || !n.actorName ? <LogoMark className="size-9 shrink-0" /> : <Avatar src={n.actorAvatar} name={n.actorName} size={36} />}
      <span className="min-w-0 flex-1">
        <span className="block break-words text-sm text-ink">{notifText(n, t)}</span>
        <span className="text-xs text-muted">{timeAgo(n.createdAt, locale)}</span>
      </span>
      {!n.readAt && <span className="mt-2 size-2 shrink-0 rounded-full bg-accent" aria-hidden />}
    </Link>
  );
}

/** Bell with an unread badge. Desktop: a dropdown. Mobile (`mobile`): a link to the full list. */
export default function NotificationBell({ mobile = false }) {
  const { firebaseUser } = useAuth();
  const { t } = useI18n();
  const [unread, setUnread] = useState(0);
  const [items, setItems] = useState(null);

  useEffect(() => {
    if (!firebaseUser) return undefined;
    let alive = true;
    const poll = () => { if (document.visibilityState === "visible") api.get("/api/notifications/unread-count").then((r) => alive && setUnread(r.data.unread)).catch(() => {}); };
    poll();
    const id = setInterval(poll, 60000);
    window.addEventListener("focus", poll);
    return () => { alive = false; clearInterval(id); window.removeEventListener("focus", poll); };
  }, [firebaseUser]);

  const openList = useCallback(async () => {
    try {
      const { data } = await api.get("/api/notifications");
      setItems(data.items);
      if (data.unread) { setUnread(0); api.post("/api/notifications/read").catch(() => {}); } // shown as new now, read from now on
    } catch { setItems([]); }
  }, []);

  if (!firebaseUser) return null;
  const btn = "relative inline-flex size-10 items-center justify-center rounded-full text-muted transition hover:bg-surface hover:text-ink";
  const badge = unread > 0 && <span className="absolute end-1 top-1 flex min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-semibold leading-4 text-accent-ink">{unread > 9 ? "9+" : unread}</span>;
  if (mobile) return <Link to="/notifications" className={btn} aria-label={t("notif.title")}><Bell className="size-5" />{badge}</Link>;

  return (
    <Popover className="w-96 max-w-[90vw]" trigger={(p) => (
      <button type="button" {...p} onClick={() => { p.onClick(); openList(); }} className={btn} aria-label={t("notif.title")}><Bell className="size-5" />{badge}</button>
    )}>
      {(close) => (
        <div data-lenis-prevent>
          <p className="px-3 py-2 font-display font-semibold">{t("notif.title")}</p>
          <div className="max-h-96 space-y-0.5 overflow-y-auto">
            {items === null ? <p className="px-3 py-6 text-center text-sm text-muted">{t("common.loading")}</p>
              : items.length === 0 ? <p className="px-3 py-6 text-center text-sm text-muted">{t("notif.empty")}</p>
              : items.slice(0, 12).map((n) => <NotificationItem key={n._id} n={n} onClick={close} />)}
          </div>
          <Link to="/notifications" onClick={close} className="mt-1 block rounded-xl px-3 py-2 text-center text-sm font-medium text-accent-text hover:bg-surface">{t("notif.viewAll")}</Link>
        </div>
      )}
    </Popover>
  );
}
