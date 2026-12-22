"use client";

import { motion, useReducedMotion } from "framer-motion";

/**
 * A statement that rises into view word by word, each word lifted out from behind its own
 * straight edge, running left to right and line to line. For text that wraps: a single
 * line is better served by MaskReveal.
 *
 * The words stay ordinary inline text separated by real spaces, so the sentence wraps,
 * selects and reads aloud exactly as if it were not animated.
 */
export default function MaskText({
  text,
  delay = 0,
  stagger = 0.03,
}: {
  text: string;
  delay?: number;
  /** Seconds between one word starting and the next. */
  stagger?: number;
}) {
  const reduced = useReducedMotion();
  const words = text.split(" ");

  return (
    <motion.span
      initial={reduced ? false : "hidden"}
      whileInView="shown"
      viewport={{ once: true, margin: "-70px" }}
      transition={{ staggerChildren: stagger, delayChildren: delay }}
    >
      {words.map((word, i) => (
        <span key={`${word}-${i}`}>
          {/* Padding and negative margin give descenders room inside the mask. */}
          <span className="-mb-[0.14em] inline-block overflow-hidden pb-[0.14em] align-bottom">
            <motion.span
              className="inline-block"
              variants={{
                hidden: { y: "115%" },
                shown: {
                  y: 0,
                  transition: { duration: 0.85, ease: [0.22, 1, 0.36, 1] },
                },
              }}
            >
              {word}
            </motion.span>
          </span>
          {i < words.length - 1 ? " " : null}
        </span>
      ))}
    </motion.span>
  );
}
