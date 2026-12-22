"use client";

import dynamic from "next/dynamic";

// Loaded only in the browser, after the page is interactive: WebGL cannot render on the
// server, and keeping three.js out of the first paint protects load time.
const MorphScene = dynamic(() => import("./particles/MorphScene"), {
  ssr: false,
});

export default function GalaxyBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
      <MorphScene />
    </div>
  );
}
