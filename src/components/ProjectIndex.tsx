import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/data/projects";

/**
 * The rest of the projects as open rows divided by hairlines. On wide screens, hovering or
 * focusing a row shows that project's screenshot beside it. Colours come from the theme
 * tokens, so the rows follow whatever surface they are placed on.
 */
export default function ProjectIndex({
  projects,
  startIndex,
}: {
  projects: Project[];
  /** Number shown on the first row; the stage above already used the ones before it. */
  startIndex: number;
}) {
  return (
    <ol className="border-t border-surface-border">
      {projects.map((project, i) => (
        <li
          key={project.slug}
          className="group relative border-b border-surface-border transition-colors hover:border-accent/50 focus-within:border-accent/50"
        >
          <div className="grid gap-x-6 gap-y-3 py-6 sm:grid-cols-[2.5rem_minmax(0,1fr)_auto] sm:items-center">
            <span
              aria-hidden
              className="font-mono text-xs text-muted"
            >
              {String(startIndex + i).padStart(2, "0")}
            </span>
            <div className="min-w-0">
              <h3 className="text-2xl font-medium tracking-[-0.02em] sm:text-3xl">
                {/* The link's ::after covers the whole row, so the row is one click target. */}
                <Link
                  href={`/projects/${project.slug}`}
                  className="decoration-1 underline-offset-[0.18em] after:absolute after:inset-0 group-hover:underline group-focus-within:underline"
                >
                  {project.title}
                </Link>
              </h3>
              <p className="mt-1.5 max-w-xl text-sm text-muted">
                {project.summary}
              </p>
              <p className="mt-2 font-mono text-xs text-muted">
                {project.techStack.join("  ·  ")}
              </p>
            </div>
            <div className="relative z-10 -ml-3 flex items-center text-sm sm:ml-0">
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center px-3 text-muted transition-colors hover:text-foreground"
              >
                Repo
                <span className="sr-only">: {project.title}</span>
              </a>
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center px-3 text-muted transition-colors hover:text-foreground"
                >
                  Live demo
                  <span className="sr-only">: {project.title}</span>
                </a>
              )}
              <span
                aria-hidden
                className="ml-2 hidden text-xl text-muted transition-[color,transform] group-hover:translate-x-1 group-hover:text-accent motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 sm:inline"
              >
                →
              </span>
            </div>
          </div>

          {project.image && (
            <div
              aria-hidden
              className="pointer-events-none absolute right-56 top-1/2 z-20 hidden w-60 -translate-y-1/2 -rotate-2 overflow-hidden rounded-lg border border-surface-border opacity-0 shadow-[0_24px_48px_-16px_rgba(0,0,0,0.7)] transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100 motion-reduce:transition-none xl:block"
            >
              <div className="relative aspect-[16/10]">
                <Image
                  src={project.image}
                  alt=""
                  fill
                  sizes="240px"
                  className="object-cover object-top"
                />
              </div>
            </div>
          )}
        </li>
      ))}
    </ol>
  );
}
