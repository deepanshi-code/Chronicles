"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import GlitchText from "@/components/GlitchText";
import FieldSlot from "@/components/particles/FieldSlot";
import { setDive } from "@/components/particles/signals";
import ScrollCue from "@/components/ScrollCue";
import StatCounter from "@/components/StatCounter";

// Icons a headline chip turns through, as SVG path data on a 24-unit grid.
const CHIP_ICONS: Record<string, React.ReactNode[]> = {
  first: [
    <path key="code" d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14" />,
    <path key="terminal" d="M4 6l6 6-6 6M12 18h8" />,
    <path key="stack" d="M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5M3 17l9 5 9-5" />,
  ],
  second: [
    <g key="network">
      <path d="M7 12l10-6M7 12l10 6" />
      <circle cx="5" cy="12" r="2.2" />
      <circle cx="19" cy="6" r="2.2" />
      <circle cx="19" cy="18" r="2.2" />
    </g>,
    <g key="chart">
      <path d="M4 20V4M4 20h16M8 16l4-5 3 3 5-7" />
    </g>,
    <g key="database">
      <ellipse cx="12" cy="6" rx="7" ry="3" />
      <path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3" />
    </g>,
  ],
};

// Small icon tile set inline with the headline. Sized in em so it scales with the type,
// and hidden on narrow screens where the name alone already fills the line. Every few
// seconds it swaps to the next icon in its set.
function HeadlineChip({
  icons,
  offset,
  round = false,
}: {
  icons: React.ReactNode[];
  /** Milliseconds added to the swap interval, so the two chips do not turn together. */
  offset: number;
  round?: boolean;
}) {
  const [index, setIndex] = useState(0);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const timer = window.setInterval(
      () => setIndex((current) => (current + 1) % icons.length),
      2600 + offset,
    );
    return () => window.clearInterval(timer);
  }, [icons.length, offset, reduced]);

  return (
    <span
      aria-hidden
      className={`hidden h-[0.66em] w-[0.66em] shrink-0 items-center justify-center overflow-hidden border border-foreground/40 bg-background/40 text-foreground backdrop-blur-sm sm:inline-flex ${
        round ? "rounded-full" : "rounded-[0.18em]"
      }`}
    >
      <svg
        key={index}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="chip-swap h-[58%] w-[58%]"
      >
        {icons[index]}
      </svg>
    </span>
  );
}

function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
}

/**
 * The hero, and the dive out of it.
 *
 * The block is several screens tall and its contents are pinned, so the first stretch of
 * scrolling does not move the page: it moves the camera. In order:
 *
 *   1. the headline swells and flies past the viewer
 *   2. the camera drops beside the vortex, whose funnel now hangs below it as a spout
 *   3. light spreads from the tip of the spout until the screen is fog
 *   4. behind the fog the field has become an overhead galaxy, which is what the fog
 *      clears on (the flagship screen that follows picks it up from there)
 *
 * The 3D half of this lives in particles/MorphScene.tsx; this file owns the page half and
 * publishes scroll progress to it through setDive(). Progress runs through a spring, so a
 * notchy mouse wheel still gives a smooth move, without replacing the browser's scrolling.
 * With reduced motion the block is an ordinary one-screen hero.
 */
export default function Hero({ projectCount }: { projectCount: number }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const still = Boolean(reduced);

  // 0 at the top of the page, 1 when the pinned hero is about to let go.
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });
  const dive = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 28,
    mass: 0.5,
    restDelta: 0.0005,
  });
  // 0 as the hero lets go, 1 once it has scrolled fully off screen.
  const { scrollYProgress: leaving } = useScroll({
    target: trackRef,
    offset: ["end end", "end start"],
  });

  useMotionValueEvent(dive, "change", (value) => {
    setDive(still ? 0 : value);
  });
  // Leaving the home page must not leave the field stuck mid-dive.
  useEffect(() => () => setDive(0), []);

  const copyScale = useTransform(dive, (value) =>
    still ? 1 : 1 + Math.pow(clamp01(value / 0.34), 3) * 15,
  );
  const copyOpacity = useTransform(dive, [0.12, 0.3], still ? [1, 1] : [1, 0]);
  const detailOpacity = useTransform(dive, [0, 0.07], still ? [1, 1] : [1, 0]);
  const pointerEvents = useTransform(dive, (value) =>
    !still && value > 0.05 ? "none" : "auto",
  );
  const groundOpacity = useTransform(dive, [0.5, 0.75], still ? [1, 1] : [1, 0]);

  // The fog starts as a point of light at the tip of the spout and swells until it fills
  // the screen, then clears once the hero has let go.
  const fogIn = useTransform(dive, [0.58, 0.72], still ? [0, 0] : [0, 1]);
  const fogOut = useTransform(leaving, [0.08, 0.55], [1, 0]);
  const fogOpacity = useTransform(
    [fogIn, fogOut],
    ([rise, clear]: number[]) => rise * clear,
  );
  const fogScale = useTransform(dive, (value) => {
    const grow = clamp01((value - 0.58) / 0.24);
    // 10 is enough for the solid middle of the gradient to reach the corners of a tall
    // phone screen, where the fog's centre is furthest from a corner.
    return 0.05 + grow * grow * 10;
  });

  return (
    <div
      ref={trackRef}
      className="relative -mt-[72px] h-[330svh] motion-reduce:h-auto"
    >
      <div className="sticky top-0 flex h-[100svh] min-h-[36rem] flex-col items-center justify-center overflow-hidden px-6 pb-14 pt-[84px] text-center motion-reduce:static">
        {/* The vortex fills the hero. */}
        <FieldSlot shape="vortex" corners={false} className="absolute inset-0" />
        {/* Ground glow: black at the top of the screen, cool slate rising from below. */}
        <motion.div
          aria-hidden
          style={{ opacity: groundOpacity }}
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,transparent_40%,color-mix(in_srgb,var(--accent-2)_30%,transparent))]"
        />

        <motion.div
          style={{ scale: copyScale, opacity: copyOpacity, pointerEvents }}
          className="relative flex origin-[50%_46%] flex-col items-center will-change-transform"
        >
          {/* Soft dark pool behind the copy so it stays readable over the streaks. */}
          <motion.div
            aria-hidden
            style={{ opacity: detailOpacity }}
            className="pointer-events-none absolute left-1/2 top-1/2 h-[46rem] w-[min(74rem,140vw)] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--background)_82%,transparent),color-mix(in_srgb,var(--background)_55%,transparent)_55%,transparent)]"
          />

          <motion.div
            style={{ opacity: detailOpacity }}
            className="relative flex flex-col items-center"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-surface-border bg-background/50 px-3 py-1 font-mono text-xs text-muted backdrop-blur-sm">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75 motion-reduce:animate-none" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
              </span>
              Open to AI / ML internships
            </span>
            <p className="mt-5 font-mono text-xs uppercase tracking-[0.3em] text-accent">
              Portfolio / 2026
            </p>
          </motion.div>

          <h1 className="relative mt-4 text-[length:clamp(3.25rem,min(13vw,16vh),10rem)] font-semibold leading-[0.9] tracking-[-0.055em]">
            <span className="flex items-center justify-center gap-[0.14em]">
              <GlitchText text="Deepanshi" delay={150} />
              <HeadlineChip icons={CHIP_ICONS.first} offset={0} />
            </span>
            <span className="flex items-center justify-center gap-[0.14em]">
              <HeadlineChip icons={CHIP_ICONS.second} offset={900} round />
              <GlitchText text="Agarwal" delay={450} />
            </span>
          </h1>

          <motion.div
            style={{ opacity: detailOpacity }}
            className="relative flex flex-col items-center"
          >
            <p className="mt-6 max-w-md font-mono text-xs uppercase leading-relaxed tracking-[0.16em] text-foreground/80">
              AI &amp; ML enthusiast and B.Tech CSE student at Graphic Era
              Deemed University. I build things end to end — learning by
              building.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3 text-sm font-medium">
              <a
                href="#projects"
                className="inline-flex min-h-11 items-center rounded-full bg-accent px-5 text-accent-ink shadow-[0_8px_24px_-8px_color-mix(in_srgb,var(--accent)_45%,transparent)] transition-transform hover:scale-105 motion-reduce:transition-none motion-reduce:hover:scale-100"
              >
                View Projects
              </a>
              <a
                href="/resume.pdf"
                className="inline-flex min-h-11 items-center rounded-full border border-surface-border bg-background/60 px-5 backdrop-blur-sm transition-colors hover:border-accent hover:text-accent"
              >
                Resume
              </a>
              <a
                href="https://github.com/deepanshi-code"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center rounded-full border border-surface-border bg-background/60 px-5 backdrop-blur-sm transition-colors hover:border-accent hover:text-accent"
              >
                GitHub
              </a>
            </div>
            <div className="mt-8 grid grid-cols-3 gap-x-3 border-t border-surface-border pt-6 text-left sm:flex sm:justify-center sm:gap-x-12">
              <StatCounter value={projectCount} label="Projects shipped" />
              <StatCounter value={2} label="Internships" />
              <StatCounter value={9.65} decimals={2} label="CGPA" />
            </div>
          </motion.div>
        </motion.div>

        {/* Only where the screen is tall enough for it to sit clear of the stats. */}
        <motion.div
          style={{ opacity: detailOpacity }}
          className="[@media(max-height:860px)]:hidden"
        >
          <ScrollCue targetId="projects" />
        </motion.div>
      </div>

      {/* The fog. Fixed, so it still covers the screen in the moment the hero lets go. It
          is centred on the spot where the scene holds the tip of the spout (58% down). */}
      <motion.div
        aria-hidden
        style={{ opacity: fogOpacity, scale: fogScale }}
        className="pointer-events-none fixed inset-0 z-30 origin-[50%_58%] bg-[radial-gradient(circle_closest-side_at_50%_58%,#ffffff_0%,#eef1f4_30%,rgba(214,221,228,0.55)_62%,rgba(214,221,228,0)_100%)] will-change-transform"
      />
    </div>
  );
}
