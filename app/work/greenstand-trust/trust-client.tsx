"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

/* ------------------------------------------------------------------ *
 * All copy lives here so edits never require touching the layout.
 * Numbers and claims are Pri's real Greenstand work (Capture Matching:
 * the engine proposes a match with a confidence %, the reviewer accepts
 * or rejects with a reason, and the correction feeds back fleet-wide).
 * ------------------------------------------------------------------ */

const META = {
  company: "Greenstand (open-source nonprofit)",
  role: "Product Designer & Researcher",
  team: "Distributed open-source designers and engineers",
  timeline: "Apr 2023 – Dec 2024",
};

const SECTIONS = [
  { id: "problem", label: "The problem" },
  { id: "loop", label: "Three people, one loop" },
  { id: "engine", label: "How it matches" },
  { id: "screen", label: "The decision screen" },
  { id: "confidence", label: "Designing for confidence" },
  { id: "override", label: "Override as input" },
  { id: "native", label: "Making AI feel native" },
  { id: "results", label: "Results" },
  { id: "reflections", label: "Reflections" },
];

const STATS = [
  { value: "Every capture", label: "checked against the tree's record before anyone is paid" },
  { value: "1 → many", label: "one reviewer's correction sharpens matching across the fleet" },
  { value: "One screen", label: "the whole accept-or-reject decision, evidence included" },
  { value: "Open source", label: "built with a distributed, all-volunteer team" },
];

const PERSONAS = [
  {
    role: "Grower",
    name: "Plants and photographs",
    q: "“Did my tree get counted?”",
    detail: "Captures each tree in the field. Their payment depends on the capture being verified.",
  },
  {
    role: "Reviewer",
    name: "Verifies the match",
    q: "“Is this the same tree, or a new one?”",
    detail: "Accepts or rejects the engine's proposed match. The human the whole system trusts.",
  },
  {
    role: "Organization",
    name: "Funds and trusts the record",
    q: "“Can I stand behind this impact?”",
    detail: "Pays for planting and reports the results. Needs a record that holds up to scrutiny.",
  },
];

const SIGNALS = [
  { icon: "◉", label: "GPS proximity", detail: "How close the two capture points sit" },
  { icon: "⚘", label: "Species", detail: "Whether the plant type matches" },
  { icon: "▣", label: "Photo similarity", detail: "Visual overlap between the images" },
  { icon: "◷", label: "Capture timing", detail: "How the captures space out over time" },
];

type StateKey = "high" | "low" | "blocked" | "override";
const STATES: {
  key: StateKey;
  tab: string;
  flag: string;
  title: string;
  body: string;
  note: string;
}[] = [
  {
    key: "high",
    tab: "High confidence",
    flag: "86% · strong match",
    title: "Show the evidence, then let them accept",
    body: "Five of six signals agree and the capture points sit within metres. The reviewer sees the match score and the evidence behind it, and accepts, informed rather than automatically.",
    note: "Accept is never the default. The reviewer reviews the evidence first.",
  },
  {
    key: "low",
    tab: "Low confidence",
    flag: "31% · below threshold",
    title: "Show no suggestion. Prevent anchoring.",
    body: "When the engine isn't sure, it offers no guess. A weak suggestion would anchor the reviewer to the wrong tree. By showing the raw signals instead, the reviewer judges fresh.",
    note: "My most deliberate decision: withholding a low-confidence guess is a feature, not a gap.",
  },
  {
    key: "blocked",
    tab: "Missing data",
    flag: "channels incomplete",
    title: "Block the decision, name what's missing",
    body: "If a capture is missing its photo or location, the match can't be trusted. The decision is blocked and the reviewer sees exactly which data is absent, instead of guessing.",
    note: "A blocked decision protects the record. No capture, no verdict.",
  },
  {
    key: "override",
    tab: "Override",
    flag: "reviewer corrects the AI",
    title: "Reject with a reason the model can use",
    body: "Not a free-text comment. Structured fields: the actual outcome and why the engine was wrong. Data the Learning Agent can act on, so the next match is better.",
    note: "Override is designed as input, not feedback. Structure is what makes it teach.",
  },
];

const RESULTS = [
  ["Verification", "A scattered judgement call", "The whole decision on one screen"],
  ["Low-confidence matches", "A guess the reviewer anchors to", "No suggestion shown, bias avoided"],
  ["Corrections", "Unstructured comments, lost", "Structured overrides that retrain"],
  ["Reach of one fix", "A single capture", "Better matching across the fleet"],
  ["AI in the UI", "A bolted-on demo", "Native cards, same design tokens"],
];

const REFLECTIONS = [
  {
    title: "Transparency into what was filtered",
    body: "The reviewer sees the match, but not what the engine ruled out. I'd surface the near-misses so they can see the AI's reasoning, not just its verdict.",
  },
  {
    title: "Scaling the reviewer's load",
    body: "As captures grow, one-at-a-time review strains. I'd batch high-confidence matches for bulk confirmation and reserve full attention for the uncertain ones.",
  },
  {
    title: "Accessibility decided in the tokens",
    body: "Contrast pairings were tested once and published as allowed combinations, so every match card meets WCAG AA without a contributor rechecking.",
  },
];

const PRINCIPLES = [
  { title: "Trust through transparency", body: "The confidence score is context, not a command. The reviewer always holds the final call." },
  { title: "Override as input, not feedback", body: "Structured corrections retrain the matcher. A comment box gives text; fields give data." },
  { title: "The AI feels native", body: "Match cards use the same tokens as every other card. No glow, no demo-ware. A tool, not a feature." },
  { title: "The edge cases are the design", body: "High confidence is easy. Low confidence, missing data, and correction are where trust is won or lost." },
];

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-eyebrow text-[11px] uppercase text-accent">{children}</p>
  );
}

export function TrustCaseStudy() {
  const [active, setActive] = useState<string>(SECTIONS[0].id);
  const [heroChoice, setHeroChoice] = useState<null | "accept" | "reject">(null);
  const [stateKey, setStateKey] = useState<StateKey>("high");
  const rootRef = useRef<HTMLDivElement>(null);

  // Scroll-spy for the table of contents.
  useEffect(() => {
    const els = SECTIONS.map((s) => document.getElementById(s.id)).filter(
      Boolean,
    ) as HTMLElement[];
    const obs = new IntersectionObserver(
      (entries) => {
        const vis = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (vis[0]) setActive(vis[0].target.id);
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 },
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  // Scroll reveal.
  useEffect(() => {
    const els = rootRef.current?.querySelectorAll(".reveal");
    if (!els) return;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            obs.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12 },
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  const current = STATES.find((s) => s.key === stateKey)!;

  return (
    <div ref={rootRef} className="mx-auto max-w-6xl px-6 py-12 sm:px-10 lg:px-14 lg:py-16">
      <div className="lg:grid lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-14">
        {/* -------- Sticky meta + contents -------- */}
        <aside className="lg:sticky lg:top-12 lg:h-fit lg:self-start">
          <Link
            href="/#work"
            className="text-eyebrow text-[11px] uppercase text-muted transition-colors hover:text-accent"
          >
            ← Back to work
          </Link>
          <h1 className="mt-6 font-display text-3xl leading-tight text-ink">
            Trust in the Loop
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-strong">
            Designing the human verification layer for Greenstand&rsquo;s AI
            tree-matching system.
          </p>

          <dl className="mt-8 space-y-4 border-t border-line pt-6 text-sm">
            {[
              ["Company", META.company],
              ["Role", META.role],
              ["Team", META.team],
              ["Timeline", META.timeline],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="text-eyebrow text-[10px] uppercase text-faint">
                  {k}
                </dt>
                <dd className="mt-1 text-muted-strong">{v}</dd>
              </div>
            ))}
          </dl>

          <nav aria-label="Contents" className="mt-8 border-t border-line pt-6">
            <p className="text-eyebrow text-[10px] uppercase text-faint">
              Contents
            </p>
            <ul className="mt-4 space-y-2.5">
              {SECTIONS.map((s) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className={`text-sm transition-colors ${
                      active === s.id
                        ? "text-accent"
                        : "text-muted hover:text-ink"
                    }`}
                  >
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        {/* -------- Content column -------- */}
        <main className="mt-14 lg:mt-0">
          {/* Hero / decision moment */}
          <section className="reveal rounded-2xl border border-line bg-gradient-to-b from-surface to-bg p-7 sm:p-10">
            <Eyebrow>The decision moment</Eyebrow>
            <h2 className="mt-5 font-display text-3xl leading-[1.22] text-ink sm:text-[2.6rem]">
              The match engine is{" "}
              <span className="text-forest">86% sure</span> these two photos are
              the same tree.
            </h2>
            <p className="mt-4 font-display text-xl italic text-muted-strong sm:text-2xl">
              A <span className="text-accent">grower&rsquo;s payment</span> is
              riding on the reviewer being right.
            </p>

            {/* Match card */}
            <div className="mt-8 overflow-hidden rounded-xl border border-line-strong bg-bg">
              <div className="flex items-center gap-3 border-b border-line px-4 py-3">
                <span className="h-2 w-2 rounded-full bg-accent" />
                <span className="font-mono text-sm text-ink">CAP-4821</span>
                <span className="text-sm text-muted">· Kakamega, Kenya</span>
                <span className="ml-auto rounded-full border border-line-strong px-2.5 py-1 text-eyebrow text-[10px] uppercase text-accent">
                  Pending review
                </span>
              </div>
              <div className="grid gap-px bg-line sm:grid-cols-2">
                <div className="bg-bg p-5">
                  <p className="text-eyebrow text-[10px] uppercase text-faint">
                    Match confidence
                  </p>
                  <p className="mt-2 text-4xl font-medium leading-none text-forest">
                    86<span className="text-2xl">%</span>
                  </p>
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-2">
                    <div className="h-full w-[86%] rounded-full bg-forest" />
                  </div>
                  <p className="mt-3 text-sm text-muted-strong">
                    <span className="text-ink">5 of 6</span> signals agree · GPS
                    within <span className="text-ink">4m</span>
                  </p>
                </div>
                <div className="bg-bg p-5">
                  <p className="text-eyebrow text-[10px] uppercase text-faint">
                    Evidence
                  </p>
                  <div className="mt-2 flex gap-2">
                    <div className="flex aspect-square flex-1 items-center justify-center rounded-lg bg-forest/15 text-forest">
                      <span className="text-lg">▣</span>
                    </div>
                    <div className="flex aspect-square flex-1 items-center justify-center rounded-lg bg-surface-2 text-muted">
                      <span className="text-lg">▣</span>
                    </div>
                  </div>
                  <p className="mt-3 text-sm text-muted-strong">
                    New capture vs on-record · same species, 3 days apart
                  </p>
                </div>
              </div>
              <div className="p-5">
                <p className="font-display text-base italic text-muted-strong">
                  What should the reviewer do?
                </p>
                <div className="mt-3 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setHeroChoice("accept")}
                    className={`rounded-lg border px-5 py-2.5 text-sm transition-colors ${
                      heroChoice === "accept"
                        ? "border-forest bg-forest/20 text-forest"
                        : "border-forest/60 bg-forest/10 text-forest hover:bg-forest/20"
                    }`}
                  >
                    Accept match
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeroChoice("reject")}
                    className={`rounded-lg border px-5 py-2.5 text-sm transition-colors ${
                      heroChoice === "reject"
                        ? "border-accent bg-accent/15 text-accent"
                        : "border-line-strong text-muted-strong hover:border-accent hover:text-accent"
                    }`}
                  >
                    Reject
                  </button>
                </div>
                {heroChoice && (
                  <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-strong">
                    {heroChoice === "accept"
                      ? "Accepted. The grower is paid and the capture joins the tree's verified history. Because the reviewer read the evidence first, acceptance is informed, not automatic."
                      : "Rejected. The reviewer's structured correction (why it wasn't a match) feeds the Learning Agent and sharpens matching across every grower in the fleet."}
                  </p>
                )}
              </div>
            </div>

            <p className="mt-7 text-base text-muted">
              I designed the system that lets a reviewer trust the AI&rsquo;s
              match{" "}
              <span className="text-muted-strong">
                — or overrule it, and teach it.
              </span>
            </p>
          </section>

          {/* The problem */}
          <Section id="problem" eyebrow="The problem" title="Who checks the AI?">
            <p className="prose-lead">
              Growers photograph the trees they plant. An algorithm proposes
              whether each new photo shows a tree already on record. Get it
              wrong and the wrong person is paid, and the impact record every
              funder relies on is quietly corrupted. The question I set out to
              answer: how do you put an AI in that decision without taking the
              judgement away from the person who has to be right?
            </p>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {STATS.map((s) => (
                <div
                  key={s.value}
                  className="rounded-xl border border-line bg-surface p-5"
                >
                  <p className="font-display text-xl text-ink">{s.value}</p>
                  <p className="mt-2 text-sm leading-relaxed text-muted-strong">
                    {s.label}
                  </p>
                </div>
              ))}
            </div>
          </Section>

          {/* Three people, one loop */}
          <Section
            id="loop"
            eyebrow="Discovery"
            title="Three people, one loop"
          >
            <p className="prose-lead">
              The verification system serves three people with different
              stakes. The design had to hold all three at once.
            </p>
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {PERSONAS.map((p) => (
                <div
                  key={p.role}
                  className="rounded-xl border border-line bg-surface p-6"
                >
                  <p className="text-eyebrow text-[10px] uppercase text-accent">
                    {p.role}
                  </p>
                  <p className="mt-2 font-display text-lg text-ink">{p.name}</p>
                  <p className="mt-3 font-display text-lg italic text-muted-strong">
                    {p.q}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-muted">
                    {p.detail}
                  </p>
                </div>
              ))}
            </div>
          </Section>

          {/* How it matches */}
          <Section
            id="engine"
            eyebrow="The model"
            title="How the engine proposes a match"
          >
            <p className="prose-lead">
              The matcher weighs four signals to score how likely a new capture
              is the same tree as one on record. None is conclusive alone, which
              is exactly why a human stays in the loop: field photos are messy,
              and a payment is real.
            </p>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {SIGNALS.map((s) => (
                <div
                  key={s.label}
                  className="rounded-xl border border-line bg-surface p-5"
                >
                  <span className="text-2xl text-forest" aria-hidden>
                    {s.icon}
                  </span>
                  <p className="mt-3 font-display text-base text-ink">
                    {s.label}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">
                    {s.detail}
                  </p>
                </div>
              ))}
            </div>
          </Section>

          {/* The decision screen */}
          <Section
            id="screen"
            eyebrow="The design"
            title="The whole decision on one screen"
          >
            <p className="prose-lead">
              I put the new capture, the candidate tree, the photo history, and
              the match score in a single view, so the reviewer never has to
              hold the comparison in their head or hunt across tabs. Expanded
              and collapsed states keep a long queue scannable.
            </p>
            <Figure
              src="/work/greenstand/capture-matching.jpg"
              alt="Capture Matching screen: a new capture compared against candidate trees with photo history, in expanded and collapsed states"
              caption="Capture Matching: the new capture, candidate trees, and photo history on one screen"
            />
          </Section>

          {/* Designing for confidence (interactive tabs) */}
          <Section
            id="confidence"
            eyebrow="Interaction"
            title="Designing for confidence"
          >
            <p className="prose-lead">
              A match score isn&rsquo;t one experience. Each confidence level
              needs a different screen. Click through the four I designed.
            </p>
            <div className="mt-8 flex flex-wrap gap-2">
              {STATES.map((s) => (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => setStateKey(s.key)}
                  className={`rounded-full border px-4 py-2 text-sm transition-colors ${
                    stateKey === s.key
                      ? "border-accent bg-accent/15 text-accent"
                      : "border-line-strong text-muted hover:text-ink"
                  }`}
                >
                  {s.tab}
                </button>
              ))}
            </div>
            <div className="mt-6 rounded-xl border border-line-strong bg-surface p-6 sm:p-8">
              <p className="text-eyebrow text-[10px] uppercase text-forest">
                {current.flag}
              </p>
              <p className="mt-3 font-display text-2xl text-ink">
                {current.title}
              </p>
              <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-strong">
                {current.body}
              </p>
              <p className="mt-5 border-t border-line pt-5 font-display text-base italic text-muted">
                {current.note}
              </p>
            </div>
          </Section>

          {/* Override as input */}
          <Section
            id="override"
            eyebrow="The learning loop"
            title="One correction improves the whole fleet"
          >
            <p className="prose-lead">
              In most systems, a correction is an unstructured comment the model
              can&rsquo;t learn from. I designed the override as input: the
              reviewer picks the real outcome and why the engine was wrong, in
              structured fields the Learning Agent can act on.
            </p>
            <div className="mt-10 grid items-stretch gap-4 md:grid-cols-4">
              {[
                ["Reviewer rejects", "the proposed match, with a reason"],
                ["Learning Agent", "captures the structured correction"],
                ["Thresholds update", "across every grower in the fleet"],
                ["Fewer overrides", "the next match is sharper"],
              ].map(([t, d], i) => (
                <div
                  key={t}
                  className="relative rounded-xl border border-line bg-surface p-5"
                >
                  <p className="text-eyebrow text-[10px] uppercase text-accent">
                    Step {i + 1}
                  </p>
                  <p className="mt-2 font-display text-base text-ink">{t}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">
                    {d}
                  </p>
                </div>
              ))}
            </div>
          </Section>

          {/* Making AI feel native */}
          <Section
            id="native"
            eyebrow="Design system"
            title="Making the AI feel native"
          >
            <p className="prose-lead">
              The match cards use the same tokens, type scale, and contrast
              rules as everything else in the product. No glowing borders, no
              demo-ware. I built the brand foundations that became Roots, the
              team&rsquo;s design system, and decided accessibility once, in the
              tokens, so the AI reads as a tool, not a feature.
            </p>
            <div className="mt-10 grid gap-5 md:grid-cols-2">
              <Figure
                src="/work/greenstand/brand-contrast-matrix.jpg"
                alt="Typography-on-color contrast matrix from the Greenstand style guide"
                caption="Contrast decided once, in the tokens: allowed pairings meet WCAG"
                bare
              />
              <Figure
                src="/work/greenstand/brand-type-scale.jpg"
                alt="Type scale specimen from the Greenstand style guide"
                caption="One type scale across the product, AI cards included"
                bare
              />
            </div>
          </Section>

          {/* Results */}
          <Section id="results" eyebrow="Results" title="What the trust layer changed">
            <div className="mt-2 overflow-hidden rounded-xl border border-line">
              <div className="hidden grid-cols-[1.3fr_1fr_1fr] bg-surface text-eyebrow text-[10px] uppercase text-faint sm:grid">
                <span className="px-5 py-3">Dimension</span>
                <span className="px-5 py-3">Before</span>
                <span className="px-5 py-3 text-forest">After</span>
              </div>
              {RESULTS.map((r) => (
                <div
                  key={r[0]}
                  className="grid gap-1 border-t border-line px-5 py-4 sm:grid-cols-[1.3fr_1fr_1fr] sm:items-center sm:gap-0 sm:px-0"
                >
                  <span className="font-display text-base text-ink sm:px-5">
                    {r[0]}
                  </span>
                  <span className="text-sm text-muted sm:px-5">{r[1]}</span>
                  <span className="text-sm text-forest sm:px-5">{r[2]}</span>
                </div>
              ))}
            </div>
            <p className="mt-8 prose-lead">
              The verification tool shipped as part of Greenstand&rsquo;s
              open-source platform. Its real contribution isn&rsquo;t a single
              metric, it&rsquo;s a trust model: the AI recommends, the reviewer
              decides, and every correction makes the next decision better.
            </p>
          </Section>

          {/* Reflections */}
          <Section id="reflections" eyebrow="Reflections" title="What I'd carry forward">
            <div className="grid gap-5 md:grid-cols-3">
              {REFLECTIONS.map((r) => (
                <div
                  key={r.title}
                  className="rounded-xl border border-line bg-surface p-6"
                >
                  <p className="font-display text-lg text-ink">{r.title}</p>
                  <p className="mt-3 text-sm leading-relaxed text-muted-strong">
                    {r.body}
                  </p>
                </div>
              ))}
            </div>

            <h3 className="mt-14 font-display text-xl text-ink">
              Design principles
            </h3>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {PRINCIPLES.map((p) => (
                <div key={p.title} className="border-t border-line pt-5">
                  <p className="font-display text-base text-ink">{p.title}</p>
                  <p className="mt-2 text-sm leading-relaxed text-muted-strong">
                    {p.body}
                  </p>
                </div>
              ))}
            </div>
          </Section>

          {/* Footer */}
          <div className="mt-20 flex flex-col gap-6 border-t border-line pt-10 sm:flex-row sm:items-center sm:justify-between">
            <Link
              href="/#work"
              className="text-eyebrow text-[11px] uppercase text-muted transition-colors hover:text-accent"
            >
              ← Back to work
            </Link>
            <Link
              href="/work/greenstand"
              className="group text-right"
            >
              <p className="text-eyebrow text-[10px] uppercase text-faint">
                Full case study
              </p>
              <p className="mt-1 font-display text-lg text-ink transition-colors group-hover:text-accent">
                Greenstand, from brand tokens to the tools people use →
              </p>
            </Link>
          </div>
        </main>
      </div>
    </div>
  );
}

function Section({
  id,
  eyebrow,
  title,
  children,
}: {
  id: string;
  eyebrow: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="reveal scroll-mt-20 pt-20">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className="mt-4 font-display text-3xl text-ink sm:text-4xl">
        {title}
      </h2>
      <div className="mt-6">{children}</div>
    </section>
  );
}

function Figure({
  src,
  alt,
  caption,
  bare,
}: {
  src: string;
  alt: string;
  caption?: string;
  bare?: boolean;
}) {
  return (
    <figure className="m-0">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        className={`w-full rounded-xl border border-line ${bare ? "" : "bg-surface"}`}
      />
      {caption && (
        <figcaption className="mt-3 text-eyebrow text-[11px] uppercase text-muted">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
