import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MessageCircle } from "lucide-react";
import api from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useI18n } from "../i18n/index.jsx";

/** Envelope-style chat icon with an unread badge. */
export default function MessagesLink() {
  const { firebaseUser } = useAuth();
  const { t } = useI18n();
  const [unread, setUnread] = useState(0);
  useEffect(() => {
    if (!firebaseUser) return undefined;
    let alive = true;
    const poll = () => { if (document.visibilityState === "visible") api.get("/api/messages/unread-count").then((r) => alive && setUnread(r.data.unread)).catch(() => {}); };
    poll();
    const id = setInterval(poll, 45000);
    window.addEventListener("focus", poll);
    return () => { alive = false; clearInterval(id); window.removeEventListener("focus", poll); };
  }, [firebaseUser]);
  if (!firebaseUser) return null;
  return (
    <Link to="/messages" aria-label={t("msg.title")} className="relative inline-flex size-10 items-center justify-center rounded-full text-muted transition hover:bg-surface hover:text-ink">
      <MessageCircle className="size-5" />
      {unread > 0 && <span className="absolute end-1 top-1 flex min-w-4 items-center justify-center rounded-full bg-coral px-1 text-[10px] font-semibold leading-4 text-white">{unread > 9 ? "9+" : unread}</span>}
    </Link>
  );
}
