import { useEffect, useState } from "react";
import { BellOff } from "lucide-react";
import api from "../api/client.js";
import { useI18n } from "../i18n/index.jsx";
import { NotificationItem } from "../components/NotificationBell.jsx";
import Button from "../components/ui/Button.jsx";
import { EmptyState, Skeleton } from "../components/ui/feedback.jsx";

export default function Notifications() {
  const { t } = useI18n();
  const [items, setItems] = useState(null);
  const [unread, setUnread] = useState(0);
  const load = () => api.get("/api/notifications").then((r) => { setItems(r.data.items); setUnread(r.data.unread); }).catch(() => setItems([]));
  useEffect(() => { load(); }, []);
  const markAll = async () => { await api.post("/api/notifications/read").catch(() => {}); setUnread(0); setItems((l) => l.map((n) => ({ ...n, readAt: n.readAt || new Date().toISOString() }))); };
  return (
    <div className="container-x max-w-2xl py-8 sm:py-12">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-3xl font-bold tracking-display sm:text-4xl">{t("notif.title")}</h1>
        {unread > 0 && <Button size="sm" variant="secondary" onClick={markAll}>{t("notif.markAll")}</Button>}
      </div>
      <div className="mt-6">
        {items === null ? <div className="space-y-2">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-16" />)}</div>
          : items.length === 0 ? <EmptyState icon={BellOff} title={t("notif.empty")} text={t("notif.emptyText")} />
          : <div className="space-y-1 rounded-2xl border border-line bg-raised p-2">{items.map((n) => <NotificationItem key={n._id} n={n} />)}</div>}
      </div>
    </div>
  );
}
