"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import BrowserFrame from "@/components/BrowserFrame";
import type { Project } from "@/data/projects";

const EASE_OUT = (t: number) => 1 - Math.pow(1 - t, 3);

/**
 * What the hero's fog clears on: the galaxy, the name, and then one project screen that
 * rises out of it lying almost flat, tips upright, sharpens and grows to full size.
 *
 * The block starts one screen before the hero ends (the negative top margin), so its
 * pinned stage is already sitting behind the hero when the hero lets go and there is no
 * moment where one scrolls in over the other. Its scroll progress therefore begins while
 * the hero is still finishing: everything visible here happens after about 0.35.
 *
 * The slot the particle field reads never moves or scales: the tilt is applied to a child
 * of it. For the first part of the sequence the slot asks the field for the vortex (which
 * by now is the overhead galaxy); once the screen is nearly upright it asks for the
 * frame, and the galaxy closes in around the screenshot.
 */
export default function Showcase({
  project,
  total,
}: {
  project: Project;
  /** How many projects the site lists, for the "01 / 15" counter. */
  total: number;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const still = Boolean(reduced);
  const [framed, setFramed] = useState(false);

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
  useMotionValueEvent(progress, "change", (value) => setFramed(value > 0.74));

  const nameOpacity = useTransform(
    progress,
    [0.36, 0.42, 0.52, 0.6],
    still ? [0, 0, 0, 0] : [0, 1, 1, 0],
  );
  const screenOpacity = useTransform(progress, [0.54, 0.62], still ? [1, 1] : [0, 1]);
  const rotateX = useTransform(progress, [0.54, 0.88], still ? [0, 0] : [66, 0], {
    ease: EASE_OUT,
  });
  const scale = useTransform(progress, [0.54, 0.88], still ? [1, 1] : [0.26, 1], {
    ease: EASE_OUT,
  });
  const y = useTransform(progress, [0.54, 0.88], still ? ["0%", "0%"] : ["34%", "0%"], {
    ease: EASE_OUT,
  });
  const blur = useTransform(progress, [0.54, 0.8], still ? [0, 0] : [9, 0]);
  const filter = useMotionTemplate`blur(${blur}px)`;
  const captionOpacity = useTransform(progress, [0.86, 0.94], still ? [1, 1] : [0, 1]);

  return (
    <div
      ref={trackRef}
      className="relative -mt-[100svh] h-[400svh] motion-reduce:mt-0 motion-reduce:h-auto"
    >
      <div className="sticky top-0 flex h-[100svh] flex-col items-center justify-center gap-5 px-4 pb-6 pt-[84px] motion-reduce:static motion-reduce:h-auto motion-reduce:py-24">
        {/* The name, alone on the galaxy for a moment. */}
        <motion.div
          aria-hidden
          style={{ opacity: nameOpacity }}
          className="pointer-events-none absolute inset-0 flex items-center justify-center gap-3"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent font-mono text-sm font-bold text-accent-ink">
            D
          </span>
          <span className="text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">
            Deepanshi Agarwal
          </span>
        </motion.div>

        <div className="w-full">
          {/* Perspective has to sit on the direct parent of the tilting element. */}
          <div
            data-field-anchor={framed || still ? "frame" : "vortex"}
            className="relative mx-auto aspect-[16/10] w-[min(100%,66rem,calc(68svh*1.6))] [perspective:1400px]"
          >
            <motion.div
              style={{ opacity: screenOpacity, rotateX, scale, y, filter }}
              className="absolute inset-0 origin-[50%_100%] will-change-transform"
            >
              <Link
                href={`/projects/${project.slug}`}
                tabIndex={-1}
                aria-hidden
                className="block h-full"
              >
                <BrowserFrame fill>
                  {project.image && (
                    <Image
                      src={project.image}
                      alt=""
                      fill
                      sizes="(min-width: 1100px) 1056px, 100vw"
                      className="object-cover object-top"
                    />
                  )}
                </BrowserFrame>
              </Link>
            </motion.div>
          </div>
        </div>

        <motion.div
          style={{ opacity: captionOpacity }}
          className="flex w-[min(100%,66rem)] flex-wrap items-center justify-between gap-x-6 gap-y-2"
        >
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-muted">
            01 / {String(total).padStart(2, "0")}
            {project.featured && " · Flagship"}
          </p>
          <p className="text-lg font-semibold tracking-[-0.02em] sm:text-xl">
            {project.title}
          </p>
          <Link
            href={`/projects/${project.slug}`}
            className="inline-flex min-h-11 items-center gap-2 font-mono text-xs uppercase tracking-[0.25em] underline decoration-1 underline-offset-4"
          >
            See case
            <span className="sr-only">: {project.title}</span>
            <span aria-hidden>→</span>
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
