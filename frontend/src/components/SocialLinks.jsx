import { cn } from "../lib/cn.js";

/** Round icon buttons that grow to show their name on hover or keyboard focus. */
export default function SocialLinks({ items, className }) {
  return (
    <div className={cn("flex flex-wrap gap-2.5", className)}>
      {items.map(({ key, label, Icon, href }) => (
        <a key={key} href={href} target="_blank" rel="noopener noreferrer nofollow" aria-label={label}
          className="group inline-flex h-11 items-center overflow-hidden rounded-xl bg-surface px-3 text-ink transition-all duration-300 hover:bg-raised hover:shadow-soft focus-visible:bg-raised focus-visible:shadow-soft">
          <Icon className="size-5 shrink-0" />
          <span className="max-w-0 overflow-hidden whitespace-nowrap text-sm font-medium opacity-0 transition-all duration-300 group-hover:ms-2 group-hover:max-w-32 group-hover:opacity-100 group-focus-visible:ms-2 group-focus-visible:max-w-32 group-focus-visible:opacity-100">{label}</span>
        </a>
      ))}
    </div>
  );
}
