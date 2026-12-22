import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import ArchitectureDiagram from "@/components/ArchitectureDiagram";
import BrowserFrame from "@/components/BrowserFrame";
import CaseStudySteps from "@/components/CaseStudySteps";
import ContactForm from "@/components/ContactForm";
import MaskText from "@/components/MaskText";
import NextProjectLink from "@/components/NextProjectLink";
import Reveal from "@/components/Reveal";
import { getProjectBySlug, projects } from "@/data/projects";

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  return {
    title: project ? project.title : "Project not found",
  };
}

const EYEBROW = "font-mono text-xs uppercase tracking-[0.3em] text-muted";
const EXTERNAL_LINK =
  "inline-flex min-h-11 items-center gap-1.5 underline decoration-surface-border decoration-1 underline-offset-4 transition-colors hover:decoration-foreground";

// One section of the page: its label and heading in a narrow left column, its content in
// the wide right one. On small screens the two stack.
function Section({
  eyebrow,
  heading,
  children,
}: {
  eyebrow: string;
  heading: string;
  children: React.ReactNode;
}) {
  return (
    <Reveal>
      <section className="mt-20 grid gap-8 border-t border-surface-border pt-10 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-14">
        <div>
          <p className={EYEBROW}>{eyebrow}</p>
          <h2 className="mt-3 text-3xl font-semibold leading-none tracking-[-0.035em]">
            {heading}
          </h2>
        </div>
        <div className="min-w-0">{children}</div>
      </section>
    </Reveal>
  );
}

// The page reads its slug from the URL, which is only known per request. Doing that
// inside a Suspense boundary lets Next.js show the page frame at once on navigation
// instead of holding the whole route until the slug resolves.
export default function ProjectDetailPage({ params }: Props) {
  return (
    <Suspense fallback={<div className="min-h-[100svh]" />}>
      <ProjectDetail params={params} />
    </Suspense>
  );
}

async function ProjectDetail({ params }: Props) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) notFound();

  const position = projects.indexOf(project);
  // Wraps around so the last project still leads somewhere.
  const nextProject = projects[(position + 1) % projects.length];

  return (
    <div className="mx-auto max-w-6xl px-6 pb-24 pt-8 sm:pt-14">
      <Link
        href="/#projects"
        className="inline-flex min-h-11 items-center gap-2 font-mono text-xs uppercase tracking-[0.25em] text-muted transition-colors hover:text-foreground"
      >
        <span aria-hidden>←</span>
        All projects
      </Link>

      <header className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:items-end lg:gap-16">
        <div>
          <p className={EYEBROW}>
            Project {String(position + 1).padStart(2, "0")} /{" "}
            {String(projects.length).padStart(2, "0")}
            {project.featured && " · Flagship"}
          </p>
          <h1 className="mt-5 text-[length:clamp(2.75rem,8vw,6.5rem)] font-semibold leading-[0.92] tracking-[-0.055em]">
            <MaskText text={project.title} stagger={0.06} />
          </h1>
          <p className="mt-7 max-w-xl text-xl leading-snug text-foreground/80 sm:text-2xl sm:tracking-[-0.01em]">
            {project.summary}
          </p>
        </div>

        <dl className="border-t border-surface-border text-sm">
          <div className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-4 border-b border-surface-border py-4">
            <dt className={EYEBROW}>Stack</dt>
            <dd className="leading-relaxed">{project.techStack.join(" · ")}</dd>
          </div>
          <div className="grid grid-cols-[5.5rem_minmax(0,1fr)] items-center gap-4 border-b border-surface-border py-1.5">
            <dt className={EYEBROW}>Links</dt>
            <dd className="flex flex-wrap gap-x-6">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${EXTERNAL_LINK} font-medium`}
                >
                  Live demo
                  <span aria-hidden className="text-xs">
                    ↗
                  </span>
                </a>
              )}
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={EXTERNAL_LINK}
              >
                Repository
                <span aria-hidden className="text-xs">
                  ↗
                </span>
              </a>
            </dd>
          </div>
        </dl>
      </header>

      {project.image && (
        <Reveal className="mt-14">
          <BrowserFrame>
            <div className="relative aspect-[16/10] overflow-hidden bg-background">
              <Image
                src={project.image}
                alt={`${project.title} preview`}
                fill
                sizes="(min-width: 1152px) 1104px, 100vw"
                className="object-cover object-top"
                priority
              />
            </div>
          </BrowserFrame>
        </Reveal>
      )}

      {project.flowchart && (
        <Section eyebrow="Architecture" heading="How it's built">
          <ArchitectureDiagram flow={project.flowchart} />
        </Section>
      )}

      <Section
        eyebrow="Details"
        heading={project.caseStudy ? "Case study" : "Deep dive"}
      >
        {project.caseStudy ? (
          <CaseStudySteps steps={project.caseStudy} />
        ) : (
          <p className="max-w-2xl whitespace-pre-line text-lg leading-relaxed text-muted">
            {project.description}
          </p>
        )}
      </Section>

      <Reveal>
        <nav aria-label="More projects" className="mt-20">
          <NextProjectLink project={nextProject} />
        </nav>
      </Reveal>

      <Section eyebrow="Contact" heading="Have a question about this project?">
        <p className="text-muted">
          Send a query directly and I&apos;ll get back to you.
        </p>
        <div className="mt-6 max-w-md">
          <ContactForm projectSlug={project.slug} />
        </div>
      </Section>
    </div>
  );
}
