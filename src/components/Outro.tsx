"use client";

import { useEffect, useRef } from "react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import FieldSlot from "@/components/particles/FieldSlot";
import { setOutro } from "@/components/particles/signals";

/**
 * The closing sequence, the hero's dive in mirror image. The field gathers back into the
 * vortex, seen from straight above this time. Scrolling swells it toward the viewer while
 * light wells up from its middle, until the screen is the pale colour of the contact
 * section, which is what arrives underneath.
 *
 * With reduced motion it is one still screen of the vortex with no light and no pinning.
 */
export default function Outro() {
  const trackRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const still = Boolean(reduced);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });
  const progress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 28,
    mass: 0.5,
    restDelta: 0.0005,
  });
  // 0 as the pinned stage lets go, 1 once the contact section has fully covered it.
  const { scrollYProgress: leaving } = useScroll({
    target: trackRef,
    offset: ["end end", "end start"],
  });

  useMotionValueEvent(progress, "change", (value) => {
    setOutro(still ? 0 : value);
  });
  useEffect(() => () => setOutro(0), []);

  const captionOpacity = useTransform(progress, [0, 0.3], still ? [1, 1] : [1, 0]);
  const lightIn = useTransform(progress, [0.4, 0.62], still ? [0, 0] : [0, 1]);
  // The light is the contact section's own colour, so it is only removed once that
  // section fills the screen and the swap cannot be seen.
  const lightOut = useTransform(leaving, [0.92, 1], [1, 0]);
  const lightOpacity = useTransform(
    [lightIn, lightOut],
    ([rise, clear]: number[]) => rise * clear,
  );
  const lightScale = useTransform(progress, (value) => {
    const grow = Math.min(1, Math.max(0, (value - 0.4) / 0.5));
    return 0.05 + grow * grow * 10;
  });

  return (
    <div
      ref={trackRef}
      aria-hidden
      className="relative h-[250svh] motion-reduce:h-[100svh]"
    >
      <div className="sticky top-0 flex h-[100svh] items-end justify-center overflow-hidden pb-10">
        <FieldSlot shape="eye" corners={false} className="absolute inset-0" />
        <motion.p
          style={{ opacity: captionOpacity }}
          className="relative font-mono text-xs uppercase tracking-[0.3em] text-muted"
        >
          Keep scrolling
        </motion.p>
      </div>

      <motion.div
        style={{ opacity: lightOpacity, scale: lightScale }}
        className="pointer-events-none fixed inset-0 z-30 bg-[radial-gradient(circle_closest-side_at_50%_50%,#ffffff_0%,#f3f1ec_30%,rgba(243,241,236,0.6)_62%,rgba(243,241,236,0)_100%)] will-change-transform"
      />
    </div>
  );
}
