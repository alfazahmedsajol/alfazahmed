import { Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { BadgeCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { TagChip } from "@/components/site/cards";
import { Reveal } from "@/components/site/reveal";
import { Container, DemoNotice, SectionHeading } from "@/components/site/section";
import { certificationsQuery, skillsQuery } from "@/lib/cms";

export function SkillsSection() {
  const { data: skillCategories } = useSuspenseQuery(skillsQuery);
  return (
      <section id="skills" className="scroll-mt-20 border-b border-border py-16 sm:py-20">
        <Container>
          <SectionHeading eyebrow="Skills" title="What we can do today" description="Every skill is labeled with an honest, self-assessed level." />
          <Reveal className="mt-10 flex flex-wrap items-center gap-4">
            <DemoNotice>Levels are self-assessed and updated as we progress</DemoNotice>
            <nav aria-label="Skill categories" className="flex flex-wrap gap-2">
              {skillCategories.map((c) => (
                <a
                  key={c.slug}
                  href={`#${c.slug}`}
                  className="rounded-full border border-border bg-surface px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-primary/50 hover:text-primary"
                >
                  {c.name}
                </a>
              ))}
            </nav>
          </Reveal>

          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            {skillCategories.map((cat, i) => (
              <Reveal key={cat.slug} delay={(i % 2) * 70}>
                <section id={cat.slug} className="panel h-full scroll-mt-24 p-7">
                  <h2 className="text-lg font-semibold text-foreground">{cat.name}</h2>
                  {cat.summary && <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{cat.summary}</p>}
                  <ul className="mt-6 space-y-4">
                    {cat.skills.map((s) => (
                      <li key={s.id} className="border-t border-border pt-4 first:border-0 first:pt-0">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-sm font-medium text-foreground">{s.name}</span>
                          {s.level_label && <TagChip>{s.level_label}</TagChip>}
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{s.description}</p>
                      </li>
                    ))}
                  </ul>
                </section>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-12 flex flex-wrap gap-3">
            <Button asChild>
              <Link to="/projects">See these skills applied</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/contact">Discuss a project</Link>
            </Button>
          </Reveal>
        </Container>
      </section>
  );
}

export function CertificationsSection() {
  const { data: certifications } = useSuspenseQuery(certificationsQuery);
  return (
      <section id="certifications" className="scroll-mt-20 border-b border-border py-16 sm:py-20">
        <Container>
          <SectionHeading eyebrow="Certifications" title="What we're studying, stated honestly" description="Each entry shows its real status: in progress, planned or self-study." />
          <Reveal className="mt-10">
            <DemoNotice>Statuses update as exams are completed</DemoNotice>
          </Reveal>

          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {certifications.map((c, i) => (
              <Reveal key={c.id} delay={(i % 3) * 70}>
                <article className="panel panel-hover flex h-full flex-col p-6">
                  <div className="flex items-start justify-between gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-background/60 text-primary">
                      <BadgeCheck className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="rounded-full border border-primary/40 bg-primary/10 px-3 py-1 font-mono text-[0.65rem] uppercase tracking-[0.14em] text-primary">
                      {c.status}
                    </span>
                  </div>
                  <h2 className="mt-5 text-base font-semibold text-foreground">{c.name}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {c.issuer}{c.issued_on ? ` · ${c.issued_on.slice(0, 4)}` : ""}{c.credential_id ? ` · ID ${c.credential_id}` : ""}
                  </p>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                    {c.description}
                  </p>
                  {c.credential_url && (
                    <a href={c.credential_url} target="_blank" rel="noreferrer" className="mt-4 text-sm text-primary hover:underline">View credential</a>
                  )}
                </article>
              </Reveal>
            ))}
          </div>

          <Reveal className="panel mt-14 p-8 sm:p-10">
            <h2 className="text-xl font-semibold text-foreground">Study approach</h2>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              Every syllabus topic gets built in the lab before it counts as learned. Configuration is
              exported, documented and rebuilt from scratch at least once — that repetition is what turns
              exam material into working knowledge.
            </p>
            <Button asChild variant="outline" className="mt-6">
              <Link to="/projects">See the lab work</Link>
            </Button>
          </Reveal>
        </Container>
      </section>
  );
}
