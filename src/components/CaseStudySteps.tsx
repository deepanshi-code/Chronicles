"use client";

import { useEffect, useRef, useState } from "react";
import type { CaseStudyStep } from "@/data/projects";

const TODO_PATTERN = /TODO\([^)]*\)/g;

// px from the viewport top. Must stay just above the largest scroll-mt on the step
// sections (scroll-mt-36 = 144px), or a jumped-to step would not count as active.
const ACTIVATION_LINE = 160;

function renderBody(text: string) {
  const parts = text.split(TODO_PATTERN);
  const matches = text.match(TODO_PATTERN) ?? [];
  const nodes: React.ReactNode[] = [];

  parts.forEach((part, i) => {
    if (part) nodes.push(part);
    if (matches[i]) {
      nodes.push(
        <span
          key={i}
          className="mx-1 inline-block rounded border border-dashed border-amber-500/50 bg-amber-500/10 px-1.5 py-0.5 font-mono text-xs text-amber-400"
        >
          {matches[i]}
        </span>,
      );
    }
  });

  return nodes;
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export default function CaseStudySteps({ steps }: { steps: CaseStudyStep[] }) {
  const [active, setActive] = useState(0);
  const sectionRefs = useRef<(HTMLElement | null)[]>([]);
  const pillBarRef = useRef<HTMLDivElement>(null);

  // The active step is the last one whose top has crossed ACTIVATION_LINE. That line sits
  // just below where jumpTo() parks a section (scroll-mt), so clicking "04" highlights 04
  // even when the sections are short enough for 05 to be on screen too.
  useEffect(() => {
    const visual = window.visualViewport;

    function update() {
      // getBoundingClientRect is relative to the layout viewport, but scrollIntoView and
      // what the reader sees follow the visual viewport. They differ when the page is
      // wider than the screen or pinch-zoomed, so measure from the visual one.
      const visualTop = visual?.offsetTop ?? 0;
      let current = 0;
      sectionRefs.current.forEach((el, i) => {
        if (el && el.getBoundingClientRect().top - visualTop <= ACTIVATION_LINE) {
          current = i;
        }
      });
      setActive(current);
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    visual?.addEventListener("scroll", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      visual?.removeEventListener("scroll", update);
    };
  }, [steps.length]);

  // Keeps the active pill visible in the horizontally scrolling mobile bar. Scrolls the
  // bar itself, never the page: scrollIntoView here would yank the page to the bar.
  // Deliberately instant: a smooth scroll here cancels the page's in-flight smooth
  // scroll from jumpTo() in Chromium, stranding the page one step short of its target.
  useEffect(() => {
    const bar = pillBarRef.current;
    const pill = bar?.children[active] as HTMLElement | undefined;
    if (!bar || !pill) return;
    bar.scrollLeft = pill.offsetLeft - bar.clientWidth / 2 + pill.clientWidth / 2;
  }, [active]);

  function jumpTo(i: number) {
    sectionRefs.current[i]?.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "start",
    });
  }

  return (
    <div className="lg:grid lg:grid-cols-[150px_1fr] lg:gap-10">
      <nav aria-label="Case study steps" className="hidden lg:block">
        <ol className="sticky top-28 flex flex-col gap-6">
          {steps.map((step, i) => (
            <li key={step.number}>
              <a
                href={`#step-${step.number}`}
                aria-current={i === active ? "step" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  jumpTo(i);
                }}
                className={`flex items-baseline gap-2 font-mono text-xs transition-colors ${
                  i === active
                    ? "text-accent"
                    : "text-muted hover:text-foreground"
                }`}
              >
                <span>{step.number}</span>
                <span className="uppercase tracking-wider">{step.label}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div
        ref={pillBarRef}
        className="sticky top-[68px] z-10 -mx-6 mb-8 flex gap-2 overflow-x-auto bg-background/85 px-6 py-2 backdrop-blur-md [scrollbar-width:none] lg:hidden [&::-webkit-scrollbar]:hidden"
      >
        {steps.map((step, i) => (
          <a
            key={step.number}
            href={`#step-${step.number}`}
            aria-current={i === active ? "step" : undefined}
            onClick={(e) => {
              e.preventDefault();
              jumpTo(i);
            }}
            className={`inline-flex min-h-11 shrink-0 items-center rounded-full border px-4 font-mono text-xs transition-colors ${
              i === active
                ? "border-accent text-accent"
                : "border-surface-border text-muted"
            }`}
          >
            {step.number} {step.label}
          </a>
        ))}
      </div>

      <div className="flex flex-col gap-16">
        {steps.map((step, i) => (
          <section
            key={step.number}
            id={`step-${step.number}`}
            ref={(el) => {
              sectionRefs.current[i] = el;
            }}
            className="scroll-mt-36 lg:scroll-mt-28"
          >
            {/* Decorative: the rail (desktop) and the eyebrow below (mobile) already
                announce the step number, so this one is hidden from assistive tech. */}
            <span
              aria-hidden="true"
              className="block font-mono text-6xl font-bold leading-none text-foreground/10 sm:text-7xl"
            >
              {step.number}
            </span>
            <p className="mt-4 font-mono text-xs uppercase tracking-[0.3em] text-accent lg:hidden">
              {step.number} &mdash; {step.label}
            </p>
            <h3 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl lg:mt-4">
              {step.heading}
            </h3>
            <p className="mt-4 max-w-xl whitespace-pre-line leading-relaxed text-muted">
              {renderBody(step.body)}
            </p>
          </section>
        ))}
      </div>
    </div>
  );
}
