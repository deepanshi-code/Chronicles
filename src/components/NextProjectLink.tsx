import Link from "next/link";
import type { Project } from "@/data/projects";

export default function NextProjectLink({ project }: { project: Project }) {
  return (
    <Link
      href={`/projects/${project.slug}`}
      className="group flex items-center justify-between gap-6 border-y border-surface-border py-8 transition-colors hover:border-accent focus-visible:border-accent"
    >
      <span className="min-w-0">
        <span className="block font-mono text-xs uppercase tracking-[0.3em] text-muted">
          Next project
        </span>
        <span className="mt-3 block text-4xl font-semibold leading-none tracking-[-0.04em] sm:text-6xl">
          {project.title}
        </span>
        <span className="mt-4 block max-w-xl text-base leading-snug text-muted">
          {project.summary}
        </span>
      </span>
      <span
        aria-hidden="true"
        className="shrink-0 text-3xl text-muted transition-transform duration-300 group-hover:translate-x-2 group-hover:text-accent motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
      >
        &rarr;
      </span>
    </Link>
  );
}
