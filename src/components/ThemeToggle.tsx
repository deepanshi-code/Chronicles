"use client";

import { useEffect, useState } from "react";

type Theme = "default" | "coral";

export default function ThemeToggle() {
  // The saved theme is applied to <html> by an inline script before React starts (see
  // layout.tsx), so read it from there. The server cannot know it and renders the default,
  // hence suppressHydrationWarning on the button below.
  const [theme, setTheme] = useState<Theme>(() =>
    typeof document !== "undefined" &&
    document.documentElement.getAttribute("data-theme") === "coral"
      ? "coral"
      : "default",
  );

  useEffect(() => {
    if (theme === "coral") {
      document.documentElement.setAttribute("data-theme", "coral");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    try {
      localStorage.setItem("theme", theme);
    } catch {
      // localStorage unavailable (private browsing, etc.) — theme just won't persist
    }
  }, [theme]);

  return (
    <button
      type="button"
      onClick={() => setTheme((t) => (t === "default" ? "coral" : "default"))}
      aria-label="Toggle color theme"
      suppressHydrationWarning
      title={theme === "default" ? "Switch to Steel & Coral theme" : "Switch to Monochrome theme"}
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-surface-border transition-colors hover:border-accent"
    >
      <span className="flex gap-0.5">
        <span className="h-2.5 w-2.5 rounded-full bg-accent" />
        <span className="h-2.5 w-2.5 rounded-full bg-accent-2" />
      </span>
    </button>
  );
}
