import ContactForm from "@/components/ContactForm";
import Hero from "@/components/Hero";
import Intro from "@/components/Intro";
import MaskReveal from "@/components/MaskReveal";
import MaskText from "@/components/MaskText";
import Outro from "@/components/Outro";
import FieldSlot from "@/components/particles/FieldSlot";
import ProjectIndex from "@/components/ProjectIndex";
import Reveal from "@/components/Reveal";
import Showcase from "@/components/Showcase";
import SpinMark from "@/components/SpinMark";
import StackCards from "@/components/StackCards";
import { projects } from "@/data/projects";

type SkillEntry = { name: string; match: string[] };

const skillEntries: SkillEntry[] = [
  { name: "Python", match: ["Python"] },
  { name: "JavaScript", match: ["JavaScript"] },
  { name: "React", match: ["React 19"] },
  { name: "Node.js / Express", match: ["Node.js", "Express", "Express 5"] },
  { name: "C / C++", match: ["C++", "C"] },
  { name: "MongoDB", match: ["MongoDB"] },
  { name: "Machine Learning", match: ["Gemini API"] },
  { name: "Data Analysis", match: [] },
];

function projectsForSkill(skill: SkillEntry) {
  if (skill.match.length === 0) return [];
  return projects.filter((p) =>
    p.techStack.some((tech) => skill.match.includes(tech)),
  );
}

const liveProjectCount = projects.filter((p) => p.liveUrl).length;

// The first few projects with a screenshot are the deck of stacking cards; the rest go in
// the index below it. The very first is also the screen that rises out of the galaxy.
// Order comes from src/data/projects.ts, so reorder there to change the line-up.
const DECK_COUNT = 5;
const deckProjects = projects.filter((p) => p.image).slice(0, DECK_COUNT);
const indexProjects = projects.filter((p) => !deckProjects.includes(p));

// Runs while the page is still being parsed, before the gate can paint. It skips the gate
// when the visitor has already entered in this browser session, and it wires up the Enter
// button without waiting for React, so the gate can never trap someone if the app's
// scripts are slow or fail to start. (Intro.tsx does the same job once React is running.)
const INTRO_BOOT = `
try { if (sessionStorage.getItem('intro')) document.documentElement.dataset.intro = 'seen'; } catch (e) {}
document.addEventListener('click', function (event) {
  var button = event.target.closest && event.target.closest('[data-intro-enter]');
  var gate = button && button.closest('.intro');
  if (!gate) return;
  gate.setAttribute('data-leaving', '');
  try { sessionStorage.setItem('intro', '1'); } catch (e) {}
  setTimeout(function () { document.documentElement.dataset.intro = 'seen'; }, 900);
});
`;

// With scripts off there is nothing to press Enter with, so the gate is not shown.
const INTRO_NOSCRIPT = ".intro{display:none}html{overflow:auto!important}";

type Practice = {
  tag: string;
  tagColor: "accent" | "accent-2";
  title: string;
  detail: string;
};

const practices: Practice[] = [
  {
    tag: "89 tests",
    tagColor: "accent",
    title: "Tested in CI",
    detail:
      "UtsavAI ships with 89 unit tests and a GitHub Actions pipeline that runs lint, types, and tests on every push — not a one-off demo.",
  },
  {
    tag: "Baseline-first",
    tagColor: "accent-2",
    title: "Validated, not assumed",
    detail:
      "Calcora's accuracy benchmark is proven with mutation testing; CodeAlpha and Bullion Basis compare every result against a baseline before trusting it.",
  },
  {
    tag: "WCAG 2 AA",
    tagColor: "accent",
    title: "Accessible by default",
    detail:
      "UtsavAI passes an axe-core accessibility scan across all four themes; this portfolio respects your reduced-motion setting throughout.",
  },
  {
    tag: `${liveProjectCount} of ${projects.length}`,
    tagColor: "accent-2",
    title: "Shipped, not just scoped",
    detail:
      "Most projects here are live, deployed demos you can click into — not just a repo link and a screenshot.",
  },
];

const facts: [string, string][] = [
  ["Focus", "Full-stack web apps & applied AI/ML"],
  ["Primary stack", "Python · JavaScript · React · Node.js"],
  ["Education", "Graphic Era Deemed University, B.Tech CSE"],
  ["Status", "Open to AI/ML internships"],
];

const timeline: { when: string; current?: boolean; text: string }[] = [
  {
    when: "Jul 2026",
    text: "Two internships: AI-Assisted Full Stack Web Development Intern at the Technology Business Incubator, Graphic Era University, and Machine Learning Intern at CodeAlpha (remote).",
  },
  {
    when: "Now",
    current: true,
    text: "B.Tech CSE (AI & ML), Graphic Era Deemed University — building full-stack and AI/ML projects alongside coursework.",
  },
  {
    when: "Next",
    text: "Looking for an AI/ML or software engineering internship to ship features to real users.",
  },
];

function SectionHeader({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  /** One line. It rises into view from behind a mask. */
  title: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <>
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-accent">
        {eyebrow}
      </p>
      <h2 className="mt-4 text-5xl font-semibold leading-[0.95] tracking-[-0.045em] sm:text-7xl">
        <MaskReveal>{title}</MaskReveal>
      </h2>
      {children}
    </>
  );
}

export default function Home() {
  return (
    <div>
      <script dangerouslySetInnerHTML={{ __html: INTRO_BOOT }} />
      <noscript>
        <style dangerouslySetInnerHTML={{ __html: INTRO_NOSCRIPT }} />
      </noscript>
      <Intro />

      {/* The opening sequence: hero, dive, galaxy, and the flagship screen rising out of it. */}
      <section id="home">
        <Hero projectCount={projects.length} />
        <Showcase project={deckProjects[0]} total={projects.length} />
      </section>

      {/* Projects sit on a light sheet laid over the dark page; the particle canvas is
          hidden beneath it. */}
      <section
        id="projects"
        data-surface="light"
        className="surface-light relative z-10 scroll-mt-0 rounded-[2rem] px-4 pb-20 pt-20 sm:mx-3 sm:rounded-[3rem] sm:px-10 sm:pb-28 sm:pt-28"
      >
        <div className="mx-auto max-w-6xl">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-muted">
            01 — Projects
          </p>
          <h2 className="mt-5 max-w-4xl text-[length:clamp(2.5rem,7vw,6rem)] font-semibold leading-[0.95] tracking-[-0.05em]">
            <MaskText text="Everything I&apos;ve built, with repos and live demos." />
          </h2>

          <div className="mt-16 sm:mt-24">
            <StackCards projects={deckProjects} />
          </div>

          <p className="mt-24 font-mono text-xs uppercase tracking-[0.3em] text-muted sm:mt-32">
            Index — {String(deckProjects.length + 1).padStart(2, "0")} to{" "}
            {String(projects.length).padStart(2, "0")}
          </p>
          <h3 className="mb-12 mt-4 text-5xl font-semibold leading-[0.95] tracking-[-0.045em] sm:text-7xl">
            <MaskReveal>More projects</MaskReveal>
          </h3>
          <ProjectIndex
            projects={indexProjects}
            startIndex={deckProjects.length + 1}
          />
        </div>
      </section>

      <section
        id="approach"
        className="mx-auto max-w-6xl scroll-mt-20 px-6 py-24"
      >
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-x-16 lg:gap-y-12">
          <Reveal className="lg:col-start-1 lg:row-start-1">
            <SectionHeader eyebrow="02 — Approach" title="How I build">
              <p className="mt-6 max-w-md text-2xl font-medium leading-tight tracking-[-0.02em] text-foreground/85 sm:text-3xl">
                <MaskText text="Practices that show up across every project, not just claims." />
              </p>
            </SectionHeader>
          </Reveal>

          {/* The network takes the whole right-hand column and stays in view beside the list. */}
          <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <FieldSlot
              shape="network"
              className="aspect-[3/2] w-full lg:sticky lg:top-28"
            />
          </div>

          <ol className="border-t border-surface-border lg:col-start-1 lg:row-start-2">
            {practices.map((practice, i) => (
              <li key={practice.title} className="border-b border-surface-border">
                <Reveal
                  delay={i * 0.05}
                  className="grid gap-x-6 gap-y-2 py-6 sm:grid-cols-[8.5rem_minmax(0,1fr)]"
                >
                  <p
                    className={`pt-1 font-mono text-xs uppercase tracking-wider ${
                      practice.tagColor === "accent"
                        ? "text-accent"
                        : "text-accent-2"
                    }`}
                  >
                    {practice.tag}
                  </p>
                  <div>
                    <h3 className="text-xl font-medium tracking-[-0.02em]">
                      {practice.title}
                    </h3>
                    <p className="mt-2 text-sm text-muted">{practice.detail}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="about" className="mx-auto max-w-6xl scroll-mt-20 px-6 py-24">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <SectionHeader eyebrow="03 — About" title="About">
              <p className="mt-6 max-w-lg leading-relaxed text-muted">
                I&apos;m an AI &amp; ML enthusiast studying B.Tech Computer
                Science Engineering at Graphic Era Deemed University. I like
                building things end to end — from implementing core algorithms
                (like Huffman coding from scratch) to shipping full-stack apps
                with AI features and real deployments. Learning by building.
              </p>
            </SectionHeader>
          </Reveal>
          <FieldSlot shape="globe" className="aspect-[4/3] w-full" />
        </div>

        <Reveal>
          <dl className="mt-14 grid gap-x-8 border-t border-surface-border sm:grid-cols-2 lg:grid-cols-4">
            {facts.map(([label, value]) => (
              <div key={label} className="border-b border-surface-border py-5">
                <dt className="font-mono text-xs uppercase tracking-wider text-muted">
                  {label}
                </dt>
                <dd className="mt-2 text-sm text-foreground">{value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>

        <Reveal>
          <h3 className="mt-14 font-mono text-xs uppercase tracking-[0.3em] text-muted">
            Skills — where I&apos;ve used them
          </h3>
          {/* A plain two-column table: each skill, and the projects that used it. */}
          <dl className="mt-5 grid gap-x-12 border-t border-surface-border md:grid-cols-2">
            {skillEntries.map((skill) => {
              const used = projectsForSkill(skill);
              return (
                <div
                  key={skill.name}
                  className="grid grid-cols-[8.5rem_minmax(0,1fr)] gap-4 border-b border-surface-border py-4 sm:grid-cols-[10.5rem_minmax(0,1fr)]"
                >
                  <dt className="pt-1 text-sm font-semibold">{skill.name}</dt>
                  <dd className="flex flex-wrap gap-x-4 text-sm text-muted">
                    {used.length > 0
                      ? used.map((project) => (
                          <a
                            key={project.slug}
                            href={`/projects/${project.slug}`}
                            className="py-1 underline decoration-surface-border decoration-1 underline-offset-4 transition-colors hover:text-foreground hover:decoration-foreground"
                          >
                            {project.title}
                          </a>
                        ))
                      : (
                        <span className="py-1">Coursework &amp; practice</span>
                      )}
                  </dd>
                </div>
              );
            })}
          </dl>
        </Reveal>

        <Reveal delay={0.1}>
          <h3 className="mt-14 font-mono text-xs uppercase tracking-[0.3em] text-muted">
            Timeline
          </h3>
          <ol className="mt-4 grid gap-6 border-l border-surface-border pl-6 md:mt-6 md:grid-cols-3 md:gap-8 md:border-l-0 md:border-t md:pl-0 md:pt-6">
            {timeline.map((entry) => (
              <li key={entry.when} className="relative">
                <span
                  aria-hidden
                  className={`absolute -left-[1.78rem] top-1.5 h-2 w-2 rounded-full md:-top-[1.78rem] md:left-0 ${
                    entry.current
                      ? "bg-accent"
                      : "border border-muted bg-background"
                  }`}
                />
                <p className="font-mono text-xs text-muted">{entry.when}</p>
                <p className="mt-1 text-sm text-foreground">{entry.text}</p>
              </li>
            ))}
          </ol>
        </Reveal>
      </section>

      <Outro />

      <section
        id="contact"
        data-surface="light"
        className="surface-light relative z-10 scroll-mt-0 rounded-b-[2rem] px-6 pb-28 pt-24 sm:rounded-b-[3rem] sm:pt-32"
      >
        <div className="mx-auto grid max-w-6xl gap-14 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-20">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.3em] text-muted">
              04 — Contact
            </p>
            <h2 className="mt-5 text-[length:clamp(3rem,9vw,7.5rem)] font-semibold leading-[0.92] tracking-[-0.055em]">
              <MaskReveal>Let&apos;s build</MaskReveal>
              <MaskReveal delay={0.08}>something.</MaskReveal>
            </h2>
            <p className="mt-7 max-w-sm text-lg leading-snug text-muted">
              Open to AI/ML and software engineering internships, or just a
              good conversation about what you&apos;re building.
            </p>
            {/* The mark floats over a soft shadow, turning. */}
            <div className="mt-12 hidden w-40 lg:block">
              <SpinMark
                label="Open to AI / ML internships · Let&apos;s build something · "
                className="w-40"
              />
              <div
                aria-hidden
                className="mx-auto mt-5 h-3 w-28 rounded-[50%] bg-foreground/25 blur-md"
              />
            </div>
          </div>
          <Reveal className="lg:pt-16">
            <ContactForm />
          </Reveal>
        </div>
      </section>
    </div>
  );
}
