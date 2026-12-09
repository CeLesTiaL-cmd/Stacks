import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MessageCircle, UserCheck, UserPlus } from "lucide-react";
import api, { errorMessage } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useI18n } from "../i18n/index.jsx";
import { useToast } from "../context/ToastContext.jsx";
import Button from "./ui/Button.jsx";

export default function FollowButton({ userId }) {
  const { firebaseUser, profile } = useAuth();
  const { t, n } = useI18n();
  const toast = useToast();
  const navigate = useNavigate();
  const [st, setSt] = useState(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let alive = true;
    api.get(`/api/users/${userId}/follow-status`).then((r) => alive && setSt(r.data)).catch(() => {});
    return () => { alive = false; };
  }, [userId, firebaseUser?.uid]);

  const own = profile && String(profile._id) === String(userId);
  const toggle = async () => {
    if (!firebaseUser) return navigate("/login");
    setBusy(true);
    try { const { data } = await api.post(`/api/users/${userId}/follow`); setSt((s) => ({ ...s, isFollowing: data.isFollowing, followers: data.followers })); }
    catch (err) { toast.error(errorMessage(err, t)); } finally { setBusy(false); }
  };
  return (
    <div className="flex flex-wrap items-center gap-3">
      {!own && (
        <Button size="sm" variant={st?.isFollowing ? "secondary" : "primary"} loading={busy} onClick={toggle} aria-pressed={!!st?.isFollowing}
          iconStart={st?.isFollowing ? <UserCheck className="size-4" /> : <UserPlus className="size-4" />}>
          {st?.isFollowing ? t("follow.following") : t("follow.follow")}
        </Button>
      )}
      {!own && st?.mutual && <Button size="sm" variant="secondary" to={`/messages/${userId}`} iconStart={<MessageCircle className="size-4" />}>{t("msg.cta")}</Button>}
      {st && <span className="text-sm text-muted tabular-nums">{t("follow.followers", { count: n(st.followers) })}</span>}
    </div>
  );
}
