"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useActiveSection } from "@/hooks/useActiveSection";
import ThemeToggle from "@/components/ThemeToggle";

// "Approach" is tracked on every screen so the wrong link never lights up while it is on
// screen, but its own link only fits in the pill from the sm breakpoint up.
const sections = [
  { id: "home", label: "Home" },
  { id: "projects", label: "Projects" },
  { id: "approach", label: "Approach", wideOnly: true },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
];
const sectionIds = sections.map((section) => section.id);

export default function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [onLight, setOnLight] = useState(false);
  const activeId = useActiveSection(sectionIds, isHome);

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 24);
      // Is the pill currently floating over a light section? Checked at its own height.
      const probe = 36;
      const light = Array.from(
        document.querySelectorAll('[data-surface="light"]'),
      ).some((surface) => {
        const rect = surface.getBoundingClientRect();
        return rect.top <= probe && rect.bottom >= probe;
      });
      setOnLight(light);
    }
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [pathname]);

  return (
    // The header strip itself is invisible and lets clicks through; only the floating
    // pill inside it is interactive. It stays in the page flow (sticky, not fixed) so the
    // content below keeps its offset.
    <header className="pointer-events-none sticky top-0 z-50 px-3 py-3">
      <nav
        aria-label="Primary"
        // Over a light section the pill takes the light surface's colours, so it reads as
        // dark-on-light there and light-on-dark everywhere else.
        className={`pointer-events-auto mx-auto flex h-12 w-fit max-w-full items-center gap-1 rounded-full border px-1.5 backdrop-blur-md transition-colors duration-300 sm:gap-3 sm:px-2 ${
          onLight ? "surface-light" : ""
        } ${
          scrolled
            ? "border-surface-border !bg-background/80"
            : "border-surface-border/60 !bg-background/40"
        }`}
      >
        <Link
          href="/"
          aria-label="Deepanshi Agarwal, home"
          className="group flex h-11 shrink-0 items-center gap-2.5 rounded-full pl-1.5 pr-1 sm:pr-3"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent font-mono text-xs font-bold text-accent-ink transition-transform group-hover:scale-105 motion-reduce:transition-none">
            D
          </span>
          <span className="hidden font-mono text-xs uppercase tracking-widest text-foreground md:inline">
            Deepanshi Agarwal
          </span>
        </Link>
        <ul className="flex items-center text-xs sm:text-sm">
          {sections.map((section) => {
            const href = section.id === "home" ? "/" : `/#${section.id}`;
            const active = isHome && activeId === section.id;
            return (
              <li
                key={section.id}
                className={section.wideOnly ? "hidden sm:block" : undefined}
              >
                <Link
                  href={href}
                  aria-current={active ? "true" : undefined}
                  className={`flex h-11 items-center rounded-full px-2.5 transition-colors sm:px-3.5 ${
                    active ? "text-accent" : "text-muted hover:text-foreground"
                  }`}
                >
                  {section.label}
                </Link>
              </li>
            );
          })}
        </ul>
        <ThemeToggle />
      </nav>
    </header>
  );
}
