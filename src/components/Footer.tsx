import Link from "next/link";

const YEAR = 2026;

const SECTIONS = [
  { href: "/#projects", label: "Projects" },
  { href: "/#approach", label: "Approach" },
  { href: "/#about", label: "About" },
  { href: "/#contact", label: "Contact" },
];

const ELSEWHERE = [
  { href: "https://github.com/deepanshi-code", label: "GitHub", external: true },
  {
    href: "https://www.linkedin.com/in/deepanshi-agarwal-87b306377",
    label: "LinkedIn",
    external: true,
  },
  { href: "/resume.pdf", label: "Resume", external: false },
];

const LINK =
  "inline-flex min-h-9 items-center text-sm text-muted transition-colors hover:text-foreground";

/**
 * Site footer, shared by every page. It has a solid background and sits above the particle
 * canvas, so whatever the field is doing does not run behind the small print.
 */
export default function Footer() {
  return (
    <footer className="relative z-10 bg-background px-6 pb-8 pt-20 sm:pt-28">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-12 md:grid-cols-[minmax(0,1.5fr)_minmax(0,0.5fr)_minmax(0,0.5fr)]">
          <div>
            <p className="max-w-md text-2xl font-semibold leading-tight tracking-[-0.03em] sm:text-4xl">
              Open to AI/ML and software engineering internships.
            </p>
            <Link
              href="/#contact"
              className="mt-7 inline-flex min-h-11 items-center gap-3 rounded-full bg-accent px-5 text-sm font-medium text-accent-ink transition-transform hover:scale-105 motion-reduce:transition-none motion-reduce:hover:scale-100"
            >
              Get in touch
              <span aria-hidden>→</span>
            </Link>
          </div>

          <nav aria-label="Footer">
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-muted">
              Sections
            </p>
            <ul className="mt-3">
              {SECTIONS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={LINK}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-muted">
              Elsewhere
            </p>
            <ul className="mt-3">
              {ELSEWHERE.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className={LINK}
                    {...(item.external
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                  >
                    {item.label}
                    {item.external && (
                      <span aria-hidden className="ml-1.5 text-xs">
                        ↗
                      </span>
                    )}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Oversized wordmark, set faint so it reads as texture rather than a heading. */}
        <p
          aria-hidden
          className="mt-16 select-none text-[length:clamp(3.5rem,19vw,16rem)] font-semibold leading-[0.8] tracking-[-0.06em] text-foreground/[0.07]"
        >
          Deepanshi
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-t border-surface-border pt-5 font-mono text-xs text-muted">
          <p>© {YEAR} Deepanshi Agarwal. Built with Next.js.</p>
          <a
            href="#top"
            className="inline-flex min-h-9 items-center gap-2 transition-colors hover:text-foreground"
          >
            Back to top
            <span aria-hidden>↑</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
