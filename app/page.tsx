import { CaseStudyCard } from "@/components/case-study-card";
import { Recognition } from "@/components/recognition";
import { caseStudies } from "@/lib/site";

const visibleStudies = caseStudies.filter((s) => !s.hidden);

export default function Home() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-16 sm:px-10 lg:px-14 lg:py-20">
      {/* Intro */}
      <section>
        <p className="max-w-4xl font-display text-2xl leading-[1.32] text-ink sm:text-[2rem]">
          I design and build{" "}
          <span className="text-accent">accessible products</span>, from{" "}
          <span className="text-forest">0-to-1 crisis tools</span> to{" "}
          <span className="text-accent">enterprise design systems</span>.
        </p>
      </section>

      {/* Selected work */}
      <section id="work" className="scroll-mt-24 pt-12">
        <div className="flex items-end justify-between border-b border-line pb-6">
          <h2 className="font-display text-2xl text-ink">Selected work</h2>
          <p className="text-eyebrow uppercase text-muted">
            {visibleStudies.length} case studies
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 items-stretch gap-6 md:grid-cols-2">
          {visibleStudies.map((study) => (
            <CaseStudyCard key={study.slug} study={study} />
          ))}
        </div>
      </section>

      {/* Recognition */}
      <Recognition />
    </div>
  );
}
