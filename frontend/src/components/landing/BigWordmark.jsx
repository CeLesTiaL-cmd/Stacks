import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";

/** The giant, half-cropped brand name at the very bottom of the page (blurs into focus when it appears). */
export default function BigWordmark() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const reduce = useReducedMotion();
  return (
    <div ref={ref} aria-hidden className="pointer-events-none select-none overflow-hidden" style={{ height: "clamp(3.2rem, 11.5vw, 10rem)" }}>
      <motion.p initial={reduce ? false : { opacity: 0, filter: "blur(26px)", y: 50 }} animate={inView || reduce ? { opacity: 1, filter: "blur(0px)", y: 0 } : {}} transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        className="text-center font-display font-extrabold leading-[0.82] tracking-display text-coral" style={{ fontSize: "clamp(5rem, 24vw, 19rem)" }}>
        Stacks
      </motion.p>
    </div>
  );
}
