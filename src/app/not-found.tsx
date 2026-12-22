import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-5xl flex-col items-start gap-6 px-6 py-24 sm:py-32">
      <span className="inline-flex items-center gap-2 rounded-full border border-surface-border px-3 py-1 font-mono text-xs text-muted">
        404
      </span>
      <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        This page doesn&apos;t exist.
      </h1>
      <p className="max-w-md text-sm text-muted">
        The link might be broken, or the project moved. Head back to the
        homepage to keep exploring.
      </p>
      <div className="mt-2 flex flex-wrap gap-4 text-sm font-medium">
        <Link
          href="/"
          className="rounded-full bg-accent px-5 py-2.5 text-accent-ink shadow-[0_8px_24px_-8px_color-mix(in_srgb,var(--accent)_45%,transparent)] transition-transform hover:scale-105"
        >
          Back to Home
        </Link>
        <Link
          href="/#projects"
          className="rounded-full border border-surface-border px-5 py-2.5 transition-colors hover:border-accent hover:text-accent"
        >
          View Projects
        </Link>
      </div>
    </div>
  );
}
