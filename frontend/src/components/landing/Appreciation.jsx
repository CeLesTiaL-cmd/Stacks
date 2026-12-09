import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight, Heart, PenLine, Star } from "lucide-react";
import api, { cachedGet, clearApiCache, errorMessage } from "../../api/client.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { useI18n } from "../../i18n/index.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { cn } from "../../lib/cn.js";
import Avatar from "../ui/Avatar.jsx";
import Button from "../ui/Button.jsx";
import { Textarea } from "../ui/form.jsx";
import { Alert, Badge } from "../ui/feedback.jsx";
import { Modal } from "../ui/Modal.jsx";
import { BlurIn } from "../ui/Motion.jsx";
import { LogoMark } from "../visuals/Logo.jsx";

const Stars = ({ value, size = "size-4" }) => <span className="inline-flex gap-0.5" aria-label={`${value}/5`}>{[1, 2, 3, 4, 5].map((i) => <Star key={i} className={cn(size, i <= value ? "fill-amber-400 text-amber-400" : "text-line")} />)}</span>;

/** Write (or edit) your own words of appreciation. They appear on the home page after a quick review. */
export function AppreciationModal({ open, onClose }) {
  const { t, n } = useI18n();
  const toast = useToast();
  const [mine, setMine] = useState(null);
  const [rating, setRating] = useState(5);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");
    api.get("/api/appreciations/mine").then((r) => { setMine(r.data); if (r.data) { setRating(r.data.rating); setMessage(r.data.message); } }).catch(() => {});
  }, [open]);

  const submit = async () => {
    setBusy(true); setError("");
    try { await api.post("/api/appreciations", { message, rating }); clearApiCache(); toast.success(t("app.thanks")); onClose(); }
    catch (err) { setError(errorMessage(err, t)); } finally { setBusy(false); }
  };
  const remove = async () => { try { await api.delete("/api/appreciations/mine"); clearApiCache(); setMine(null); setMessage(""); toast.info(t("app.removed")); onClose(); } catch (err) { setError(errorMessage(err, t)); } };

  return (
    <Modal open={open} onClose={onClose} title={t("app.modalTitle")}
      footer={<>{mine && <Button variant="ghost" className="me-auto text-danger" onClick={remove}>{t("common.delete")}</Button>}<Button variant="secondary" onClick={onClose}>{t("common.cancel")}</Button><Button loading={busy} disabled={message.trim().length < 10} onClick={submit}>{t("app.submit")}</Button></>}>
      <div className="space-y-4">
        {mine && <p className="text-sm text-muted">{t("app.status")}: <Badge tone={mine.status === "approved" ? "accent" : mine.status === "rejected" ? "danger" : "warn"}>{t(`status.${mine.status}`)}</Badge></p>}
        <div>
          <p className="mb-1.5 text-sm font-medium">{t("app.rating")}</p>
          <div className="flex gap-1" role="radiogroup" aria-label={t("app.rating")}>
            {[1, 2, 3, 4, 5].map((i) => <button key={i} type="button" role="radio" aria-checked={rating === i} onClick={() => setRating(i)} aria-label={`${i}`} className="rounded-lg p-1 transition hover:scale-110"><Star className={cn("size-7", i <= rating ? "fill-amber-400 text-amber-400" : "text-line")} /></button>)}
          </div>
        </div>
        <div>
          <label htmlFor="app-msg" className="mb-1.5 block text-sm font-medium">{t("app.message")}</label>
          <Textarea id="app-msg" value={message} maxLength={280} onChange={(e) => setMessage(e.target.value)} placeholder={t("app.placeholder")} className="min-h-32" />
          <p className="mt-1 text-end text-xs text-muted tabular-nums">{n(message.length)}/280</p>
        </div>
        <p className="text-xs text-muted">{t("app.note")}</p>
        {error && <Alert tone="danger">{error}</Alert>}
      </div>
    </Modal>
  );
}

/** "Words of Appreciation": real notes from students and teachers, in a card that slides out of an envelope. */
export default function Appreciation() {
  const { t } = useI18n();
  const { firebaseUser } = useAuth();
  const navigate = useNavigate();
  const reduce = useReducedMotion();
  const [items, setItems] = useState([]);
  const [i, setI] = useState(0);
  const [open, setOpen] = useState(false);
  const [paused, setPaused] = useState(false);
  const ref = useRef(null);
  const inView = useInView(ref, { margin: "-20% 0px" });

  useEffect(() => { cachedGet("/api/appreciations", { ttl: 120000 }).then((r) => setItems(Array.isArray(r) ? r : [])).catch(() => {}); }, [open]);
  useEffect(() => {
    if (!inView || paused || reduce || items.length < 2) return undefined;
    const id = setInterval(() => setI((x) => (x + 1) % items.length), 6500);
    return () => clearInterval(id);
  }, [inView, paused, reduce, items.length]);

  const cur = items.length ? items[i % items.length] : null;
  const go = (d) => setI((x) => (x + d + items.length) % items.length);
  const write = () => (firebaseUser ? setOpen(true) : navigate("/login"));
  const arrow = "inline-flex size-11 items-center justify-center rounded-full border border-line bg-raised shadow-soft transition hover:border-ink/40 disabled:opacity-40";

  return (
    <section ref={ref} className="section" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="container-x">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow mb-2">{t("app.eyebrow")}</p>
          <BlurIn className="font-display text-4xl font-bold tracking-display sm:text-5xl">{t("app.title")}</BlurIn>
          <p className="mt-3 text-muted">{t("app.sub")}</p>
        </div>

        <div className="relative mx-auto mt-14 h-[23rem] w-full max-w-md sm:h-[21rem]">
          <div className="absolute inset-x-0 bottom-0 h-[64%] rounded-3xl border border-accent/25 bg-accent/10" />
          <div className="absolute inset-x-6 top-[26%] h-[22%] bg-accent/15" style={{ clipPath: "polygon(0 100%, 50% 0, 100% 100%)", transform: "translateY(-100%)" }} aria-hidden />
          <div className="absolute inset-x-0 top-0 z-10 flex justify-center">
            <AnimatePresence mode="wait">
              <motion.article key={cur?._id || "empty"} initial={reduce ? false : { y: 70, opacity: 0, rotate: -2 }} animate={{ y: 0, opacity: 1, rotate: 0 }} exit={reduce ? undefined : { y: -26, opacity: 0 }} transition={{ type: "spring", stiffness: 160, damping: 20 }}
                className="w-[88%] rounded-2xl border border-line bg-raised p-5 text-center shadow-lift">
                {cur ? (
                  <>
                    <div className="mx-auto w-fit">{cur.name === "Stacks Admin" || cur.name === "Stacks Moderator" ? <LogoMark className="size-12" /> : <Avatar src={cur.avatarUrl} name={cur.name} size={48} />}</div>
                    <p className="mt-2 font-display font-semibold">{cur.name}</p>
                    <p className="text-xs text-muted">{cur.roleLabel}</p>
                    <div className="mt-2 flex items-center justify-center gap-2"><Stars value={cur.rating} /><span className="text-xs tabular-nums text-muted">{cur.rating}.0</span></div>
                    <p className="mt-3 line-clamp-5 break-words text-sm leading-relaxed text-ink/90">“{cur.message}”</p>
                  </>
                ) : (
                  <>
                    <Heart className="mx-auto size-9 text-coral" strokeWidth={1.6} />
                    <p className="mt-3 font-display text-lg font-semibold">{t("app.emptyTitle")}</p>
                    <p className="mt-1 text-sm text-muted">{t("app.empty")}</p>
                  </>
                )}
              </motion.article>
            </AnimatePresence>
          </div>
          <div className="absolute inset-x-0 bottom-0 z-20 h-[46%] rounded-b-3xl border border-t-0 border-accent/30 bg-accent/20 backdrop-blur-[1px]" style={{ clipPath: "polygon(0 0, 50% 46%, 100% 0, 100% 100%, 0 100%)" }} aria-hidden />
          <Heart className="absolute bottom-[14%] left-1/2 z-30 size-6 -translate-x-1/2 fill-coral text-coral" aria-hidden />
        </div>

        <div className="mt-8 flex flex-col items-center gap-5">
          {items.length > 1 && (
            <div className="flex items-center gap-4">
              <button className={arrow} onClick={() => go(-1)} aria-label={t("common.prev")}><ChevronLeft className="size-5 rtl:rotate-180" /></button>
              <div className="flex gap-1.5">{items.map((_, k) => <button key={k} onClick={() => setI(k)} aria-label={`${k + 1}`} className={cn("h-2 rounded-full transition-all", k === i % items.length ? "w-6 bg-accent" : "w-2 bg-line hover:bg-subtle")} />)}</div>
              <button className={arrow} onClick={() => go(1)} aria-label={t("common.next")}><ChevronRight className="size-5 rtl:rotate-180" /></button>
            </div>
          )}
          <Button variant="secondary" onClick={write} iconStart={<PenLine className="size-4" />}>{t("app.write")}</Button>
        </div>
      </div>
      <AppreciationModal open={open} onClose={() => setOpen(false)} />
    </section>
  );
}
