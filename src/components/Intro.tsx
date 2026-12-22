"use client";

import { useEffect, useRef } from "react";
import { replayFieldIntro } from "@/components/particles/signals";
import SpinMark from "@/components/SpinMark";

/**
 * The first-visit gate: a barcode bar that fills, the spinning mark, one line of
 * introduction and an Enter button. It covers the page until Enter is pressed.
 *
 * A gate is a deliberate speed bump, so it is kept as light as one can be:
 *   - shown once per browser session, not on every load
 *   - not shown with reduced motion, or with scripts off
 *   - a real dialog: focus starts on Enter and stays there, so Enter, Space or a click
 *     all get through, and nothing behind it can be tabbed to
 *   - the button also works before React has started (see INTRO_BOOT in page.tsx)
 *
 * It has no sound option because the site has no sound.
 */
export default function Intro() {
  const gateRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const gate = gateRef.current;
    // Hidden by CSS when already entered this session, or with reduced motion.
    if (!gate || getComputedStyle(gate).display === "none") return;
    buttonRef.current?.focus({ preventScroll: true });
  }, []);

  function markSeen() {
    document.documentElement.dataset.intro = "seen";
  }

  function enter() {
    const gate = gateRef.current;
    if (!gate || gate.hasAttribute("data-leaving")) return;
    gate.setAttribute("data-leaving", "");
    try {
      sessionStorage.setItem("intro", "1");
    } catch {
      // Storage unavailable (private browsing): the gate will simply show again next load.
    }
    // Let the vortex assemble in view rather than behind the gate.
    replayFieldIntro();
    // In case the lift animation's end event never arrives.
    window.setTimeout(markSeen, 900);
  }

  return (
    <div
      ref={gateRef}
      role="dialog"
      aria-modal="true"
      aria-label="Deepanshi Agarwal, portfolio"
      className="intro"
      onAnimationEnd={(event) => {
        if (event.animationName === "intro-out") markSeen();
      }}
      onKeyDown={(event) => {
        // Enter is the only control, so Tab has nowhere else it should go.
        if (event.key === "Tab") {
          event.preventDefault();
          buttonRef.current?.focus();
        }
      }}
    >
      <div
        aria-hidden
        className="absolute left-1/2 top-5 flex -translate-x-1/2 flex-col gap-1.5"
      >
        <div className="intro-bar" />
        <div className="flex justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
          <span>Portfolio</span>
          <span>2026</span>
        </div>
      </div>

      <div className="flex flex-col items-center px-6 text-center">
        <SpinMark
          label="Deepanshi Agarwal · Portfolio 2026 · AI / ML · "
          className="w-36 text-foreground sm:w-44"
        />
        <p className="mt-7 max-w-[17rem] text-lg font-semibold leading-tight tracking-[-0.02em]">
          Deepanshi Agarwal. AI &amp; ML enthusiast and B.Tech CSE student.
        </p>
        <button
          ref={buttonRef}
          type="button"
          data-intro-enter
          onClick={enter}
          className="intro-enter mt-7 inline-flex min-h-11 items-center gap-10 border border-foreground/30 px-4 font-mono text-xs uppercase tracking-[0.25em] transition-colors hover:border-foreground hover:bg-foreground hover:text-background focus-visible:border-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground"
        >
          Enter
          <span aria-hidden>→</span>
        </button>
      </div>
    </div>
  );
}
