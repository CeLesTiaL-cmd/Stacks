import { useRef } from "react";
import { useInView, useReducedMotion } from "motion/react";
import { cn } from "../../lib/cn.js";

/** The giant brand name at the very bottom: crisp on the left, softly blurred and faded on the right; focus sweeps in once. */
export default function BigWordmark() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const reduce = useReducedMotion();
  return (
    <div ref={ref} aria-hidden className={cn("wm pointer-events-none relative select-none overflow-hidden", (inView || reduce) && "is-in")} style={{ height: "clamp(3.2rem, 11.5vw, 10rem)" }}>
      <p className="wm-layer wm-blur">Stacks</p>
      <p className="wm-layer wm-crisp">Stacks</p>
    </div>
  );
}
