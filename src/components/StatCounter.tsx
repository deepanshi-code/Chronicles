"use client";

import { useEffect, useRef, useState } from "react";
import { animate, useInView } from "framer-motion";

export default function StatCounter({
  value,
  decimals = 0,
  suffix = "",
  label,
}: {
  value: number;
  decimals?: number;
  suffix?: string;
  label: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-40px" });
  // Starts at the real value (not 0) so SSR output, no-JS clients, crawlers, and any
  // edge case where isInView never fires all still show the correct number. The
  // count-up below is a pure visual enhancement layered on top of that.
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (!isInView) return;
    // Reduced motion: leave the real value that is already showing.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const controls = animate(0, value, {
      duration: 1.2,
      ease: "easeOut",
      onUpdate: setDisplay,
    });
    return () => controls.stop();
  }, [isInView, value]);

  return (
    <div ref={ref} className="text-center sm:text-left">
      <p className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
        {display.toFixed(decimals)}
        {suffix}
      </p>
      <p className="mt-1 font-mono text-xs uppercase tracking-wider text-muted">
        {label}
      </p>
    </div>
  );
}
