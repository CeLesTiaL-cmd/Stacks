import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, MessageCircle, Send, Trash2 } from "lucide-react";
import api, { errorMessage } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useI18n } from "../i18n/index.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { cn } from "../lib/cn.js";
import { timeAgo } from "../lib/format.js";
import Avatar from "../components/ui/Avatar.jsx";
import Button from "../components/ui/Button.jsx";
import EmojiPicker from "../components/EmojiPicker.jsx";
import { Alert, EmptyState, Skeleton } from "../components/ui/feedback.jsx";

/** Study chat. Only people who follow each other can message (the server enforces it). */
export default function Messages() {
  const { userId } = useParams();
  const { t, locale } = useI18n();
  const { profile } = useAuth();
  const toast = useToast();
  const [convs, setConvs] = useState(null);
  const [thread, setThread] = useState({ messages: [], canSend: false, user: null, loading: !!userId, error: false });
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const lastAt = useRef(null);
  const end = useRef(null);
  const box = useRef(null);

  const loadConvs = useCallback(() => api.get("/api/messages").then((r) => setConvs(r.data)).catch(() => setConvs((c) => c || [])), []);
  useEffect(() => {
    loadConvs();
    const id = setInterval(() => { if (document.visibilityState === "visible") loadConvs(); }, 15000);
    return () => clearInterval(id);
  }, [loadConvs, userId]);

  useEffect(() => {
    if (!userId) return undefined;
    let alive = true;
    lastAt.current = null;
    setThread({ messages: [], canSend: false, user: null, loading: true, error: false });
    const load = (first) => api.get(`/api/messages/with/${userId}`, { params: first || !lastAt.current ? {} : { after: lastAt.current } })
      .then((r) => {
        if (!alive) return;
        setThread((s) => ({ messages: first ? r.data.messages : [...s.messages, ...r.data.messages.filter((m) => !s.messages.some((x) => x._id === m._id))], canSend: r.data.canSend, user: r.data.user, loading: false, error: false }));
        const last = r.data.messages.at(-1);
        if (last) lastAt.current = last.createdAt;
        if (r.data.messages.length) loadConvs();
      })
      .catch(() => alive && setThread((s) => ({ ...s, loading: false, error: true })));
    load(true);
    const id = setInterval(() => { if (document.visibilityState === "visible") load(false); }, 4000); // gentle polling, no extra server needed
    return () => { alive = false; clearInterval(id); };
  }, [userId, loadConvs]);

  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [thread.messages.length, userId]);

  const send = async (e) => {
    e?.preventDefault();
    const body = text.trim();
    if (!body || sending) return;
    setSending(true);
    try {
      const { data } = await api.post(`/api/messages/with/${userId}`, { text: body });
      setThread((s) => ({ ...s, messages: s.messages.some((m) => m._id === data._id) ? s.messages : [...s.messages, data] }));
      lastAt.current = data.createdAt; setText(""); loadConvs();
    } catch (err) { toast.error(errorMessage(err, t)); } finally { setSending(false); }
  };
  const remove = async (m) => { try { await api.delete(`/api/messages/${m._id}`); setThread((s) => ({ ...s, messages: s.messages.filter((x) => x._id !== m._id) })); loadConvs(); } catch (err) { toast.error(errorMessage(err, t)); } };
  const addEmoji = (em) => setText((v) => `${v}${em}`);

  const me = String(profile?._id || "");
  return (
    <div className="container-x py-6 sm:py-10">
      <h1 className="font-display text-3xl font-bold tracking-display">{t("msg.title")}</h1>
      <p className="mt-1 text-sm text-muted">{t("msg.note")}</p>
      <div className="mt-5 grid h-[calc(100dvh-14rem)] min-h-[28rem] grid-cols-1 overflow-hidden rounded-3xl border border-line bg-raised md:grid-cols-[18rem_1fr]">
        <aside className={cn("min-h-0 overflow-y-auto border-line md:border-e", userId && "hidden md:block")} data-lenis-prevent>
          {convs === null ? <div className="space-y-2 p-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-14" />)}</div>
            : convs.length === 0 ? <div className="p-6 text-center"><MessageCircle className="mx-auto size-8 text-subtle" strokeWidth={1.5} /><p className="mt-3 font-medium">{t("msg.empty")}</p><p className="mt-1 text-sm text-muted">{t("msg.emptyText")}</p><Button to="/leaderboard" size="sm" variant="secondary" className="mt-4">{t("nav.leaderboard")}</Button></div>
            : convs.map((c) => (
              <Link key={c.user._id} to={`/messages/${c.user._id}`} className={cn("flex items-center gap-3 px-4 py-3 transition hover:bg-surface", String(c.user._id) === userId && "bg-accent-tint/60")}>
                <Avatar src={c.user.avatarUrl} name={c.user.name} size={40} />
                <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{c.user.name}</span><span className="block truncate text-xs text-muted">{c.last.mine ? `${t("msg.you")}: ` : ""}{c.last.text}</span></span>
                {c.unread > 0 && <span className="flex min-w-5 items-center justify-center rounded-full bg-coral px-1.5 text-[11px] font-semibold leading-5 text-white">{c.unread}</span>}
              </Link>))}
        </aside>

        <section className={cn("flex min-h-0 flex-col", !userId && "hidden md:flex")}>
          {!userId ? <div className="flex flex-1 items-center justify-center p-6"><EmptyState icon={MessageCircle} title={t("msg.pick")} /></div> : thread.error && !thread.user ? <div className="p-6"><Alert tone="danger">{t("err.generic")}</Alert></div> : (
            <>
              <header className="flex items-center gap-3 border-b border-line px-4 py-3">
                <Link to="/messages" className="rounded-full p-1.5 text-muted hover:bg-surface md:hidden" aria-label={t("common.back")}><ArrowLeft className="size-5 rtl:rotate-180" /></Link>
                {thread.user ? <Link to={`/profile/${userId}`} className="flex min-w-0 items-center gap-3"><Avatar src={thread.user.avatarUrl} name={thread.user.name} size={36} /><span className="min-w-0"><span className="block truncate font-medium">{thread.user.name}</span>{thread.user.university && <span className="block truncate text-xs text-muted">{thread.user.university}</span>}</span></Link> : <Skeleton className="h-9 w-40" />}
              </header>
              <div className="min-h-0 flex-1 space-y-2 overflow-y-auto px-4 py-4" data-lenis-prevent aria-live="polite">
                {thread.loading ? <Skeleton className="h-10 w-2/3" /> : thread.messages.length === 0 ? <p className="py-10 text-center text-sm text-muted">{t("msg.startHint")}</p> : thread.messages.map((m) => {
                  const mine = String(m.from) === me;
                  return (
                    <div key={m._id} className={cn("group flex items-end gap-1.5", mine ? "justify-end" : "justify-start")}>
                      {mine && <button onClick={() => remove(m)} className="rounded-full p-1.5 text-subtle opacity-0 transition hover:text-danger focus:opacity-100 group-hover:opacity-100" aria-label={t("common.delete")}><Trash2 className="size-3.5" /></button>}
                      <div className={cn("max-w-[80%] rounded-2xl px-3.5 py-2 text-sm", mine ? "rounded-ee-md bg-accent text-accent-ink" : "rounded-es-md bg-surface")}>
                        <p className="whitespace-pre-wrap break-words">{m.text}</p>
                        <p className={cn("mt-0.5 text-[10px]", mine ? "text-accent-ink/70" : "text-muted")}>{timeAgo(m.createdAt, locale)}</p>
                      </div>
                    </div>);
                })}
                <div ref={end} />
              </div>
              {thread.canSend ? (
                <form onSubmit={send} className="flex items-end gap-2 border-t border-line p-3">
                  <EmojiPicker onPick={addEmoji} side="top" />
                  <textarea ref={box} value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} rows={1} placeholder={t("msg.placeholder")} aria-label={t("msg.placeholder")}
                    onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
                    className="max-h-28 min-h-11 flex-1 resize-none rounded-2xl border border-line bg-canvas px-4 py-2.5 text-ink placeholder:text-subtle focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25" />
                  <Button type="submit" size="icon" loading={sending} disabled={!text.trim()} aria-label={t("msg.send")}><Send className="size-4 rtl:rotate-180" /></Button>
                </form>
              ) : !thread.loading && <div className="border-t border-line p-4 text-center text-sm text-muted">{t("msg.needMutual")} <Link className="text-accent-text underline" to={`/profile/${userId}`}>{t("msg.viewProfile")}</Link></div>}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
