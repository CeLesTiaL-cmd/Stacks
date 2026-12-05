/** One human sentence per notification type (the names are already masked by the server for staff). */
export function notifText(n, t) {
  const v = { name: n.actorName || "", title: n.contentTitle || "" };
  const base = t(`notif.${n.type}`, v);
  return n.type === "rejected" && n.extra ? `${base} — ${t("notif.reason", { reason: n.extra })}` : base;
}
export function notifLink(n) {
  if (n.type === "follow") return n.actorId ? `/profile/${n.actorId}` : "/notifications";
  return n.contentSlug ? `/content/${n.contentSlug}` : "/notifications";
}
