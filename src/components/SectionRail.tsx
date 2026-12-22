"use client";

import { usePathname } from "next/navigation";
import { useActiveSection } from "@/hooks/useActiveSection";

const sections = [
  { id: "home", label: "Home" },
  { id: "projects", label: "Projects" },
  { id: "approach", label: "Approach" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
];
const sectionIds = sections.map((section) => section.id);

export default function SectionRail() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const activeId = useActiveSection(sectionIds, isHome);

  if (!isHome) return null;

  return (
    <nav
      aria-label="Section navigation"
      // Only shown once the screen is wide enough for the rail to sit beside the content
      // column rather than on top of it. The difference blend keeps it visible over both
      // the dark page and the light project index.
      className="fixed right-6 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-5 mix-blend-difference min-[1440px]:flex"
    >
      {sections.map((section) => {
        const active = activeId === section.id;
        return (
          <a
            key={section.id}
            href={`#${section.id}`}
            className="group flex items-center gap-3"
          >
            <span
              className={`font-mono text-[11px] uppercase tracking-wider transition-all duration-300 ${
                active
                  ? "translate-x-0 text-foreground opacity-100"
                  : "translate-x-2 text-muted opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
              }`}
            >
              {section.label}
            </span>
            <span
              className={`block rounded-full transition-all duration-300 ${
                active
                  ? "h-2.5 w-2.5 bg-accent"
                  : "h-1.5 w-1.5 bg-surface-border group-hover:bg-muted"
              }`}
            />
          </a>
        );
      })}
    </nav>
  );
}
