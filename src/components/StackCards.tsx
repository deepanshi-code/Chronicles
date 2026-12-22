"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import type { Project } from "@/data/projects";

// Where the first card pins, in pixels below the top of the screen, and how much lower
// each later card pins, so the edge of the one before stays in sight above it.
const PIN_TOP = 88;
const PIN_STEP = 12;

/**
 * The lead projects as a deck. Each card pins near the top of the screen; the next one
 * slides up over it, and as it does the covered card shrinks back a little and goes out
 * of focus, so the deck reads as a stack receding into the page.
 *
 * Pinning is plain `position: sticky`. The only scripted part is the recede effect, which
 * writes transform and filter straight to the cards on scroll (no React re-render), and
 * is skipped entirely with reduced motion. On short screens, where a pinned card would
 * not fit, the cards simply scroll as a list.
 */
export default function StackCards({ projects }: { projects: Project[] }) {
  const cards = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const update = () => {
      const list = cards.current;
      for (let i = 0; i < list.length; i++) {
        const card = list[i];
        const next = list[i + 1];
        if (!card) continue;
        let covered = 0;
        if (next) {
          const rect = card.getBoundingClientRect();
          const nextTop = next.getBoundingClientRect().top;
          // 0 while the next card is still below this one, 1 once it lies fully over it.
          covered = Math.min(1, Math.max(0, (rect.bottom - nextTop) / rect.height));
        }
        card.style.transform = `scale(${1 - covered * 0.06})`;
        card.style.filter = covered > 0.01 ? `blur(${covered * 5}px)` : "";
        card.style.opacity = String(1 - covered * 0.35);
      }
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [projects.length]);

  return (
    <ol className="space-y-5">
      {projects.map((project, i) => (
        <li
          key={project.slug}
          className="sticky [@media(max-height:640px)]:static"
          style={{ top: PIN_TOP + i * PIN_STEP }}
        >
          <article
            ref={(element) => {
              cards.current[i] = element;
            }}
            className="grid origin-top gap-3 rounded-[1.75rem] bg-surface p-3 will-change-transform md:grid-cols-[minmax(0,0.44fr)_minmax(0,0.56fr)] md:gap-6"
          >
            <Link
              href={`/projects/${project.slug}`}
              tabIndex={-1}
              aria-hidden
              className="relative block aspect-[16/10] overflow-hidden rounded-[1.25rem] bg-foreground/10 md:aspect-auto md:min-h-[min(58svh,27rem)]"
            >
              {project.image && (
                <Image
                  src={project.image}
                  alt=""
                  fill
                  sizes="(min-width: 768px) 44vw, 100vw"
                  className="object-cover object-top"
                />
              )}
            </Link>

            <div className="flex flex-col px-3 pb-3 pt-2 md:py-6 md:pr-7">
              <p className="font-mono text-xs text-muted">
                ({String(i + 1).padStart(2, "0")})
                {project.featured && " · Flagship"}
              </p>
              <h3 className="mt-3 text-3xl font-semibold leading-none tracking-[-0.04em] sm:text-5xl">
                {project.title}
              </h3>
              <p className="mt-4 max-w-md text-base leading-snug text-foreground/80 sm:text-xl sm:tracking-[-0.01em]">
                {project.summary}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-x-5 border-t border-surface-border pt-3 text-sm font-medium">
                <Link
                  href={`/projects/${project.slug}`}
                  className="inline-flex min-h-11 items-center underline decoration-1 underline-offset-4"
                >
                  See case
                  <span className="sr-only">: {project.title}</span>
                </Link>
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center text-muted transition-colors hover:text-foreground"
                >
                  Repo
                  <span className="sr-only">: {project.title}</span>
                </a>
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center text-muted transition-colors hover:text-foreground"
                  >
                    Live demo
                    <span className="sr-only">: {project.title}</span>
                  </a>
                )}
              </div>

              <p className="mt-auto hidden max-w-xs self-end pt-6 font-mono text-xs leading-relaxed text-muted md:block">
                {project.techStack.join("  ·  ")}
              </p>
            </div>
          </article>
        </li>
      ))}
    </ol>
  );
}
