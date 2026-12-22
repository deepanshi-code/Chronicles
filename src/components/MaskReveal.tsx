"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

/**
 * One line of a heading that rises into view from behind a straight edge, as if lifted
 * out of a slot. Use one per line; `delay` staggers a multi-line heading.
 *
 * The outer span is the mask. Its padding and negative margin give descenders (g, y, p)
 * room inside the mask without changing the heading's line spacing.
 */
export default function MaskReveal({
  children,
  delay = 0,
}: {
  children: ReactNode;
  delay?: number;
}) {
  const reduced = useReducedMotion();

  return (
    <span className="-mb-[0.14em] block overflow-hidden pb-[0.14em]">
      <motion.span
        className="block"
        initial={reduced ? false : { y: "115%" }}
        whileInView={{ y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.span>
    </span>
  );
}
