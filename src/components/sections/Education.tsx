"use client";
import { motion, useScroll, useSpring } from "framer-motion";
import { useRef } from "react";
import { GraduationCap, Award, ExternalLink } from "lucide-react";
import { education, certifications } from "@/content/portfolio";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { LinkOrHint } from "@/components/ui/LinkOrHint";
import { Placeholder } from "@/components/ui/Placeholder";

export function Education() {
  const line = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: line, offset: ["start 80%", "end 60%"] });
  const fill = useSpring(scrollYProgress, { stiffness: 100, damping: 28 });

  return (
    <section id="education" aria-label="Education and certifications" className="relative py-28 sm:py-36">
      <div className="container-site">
        <SectionHeading eyebrow="06 — Education" title="Learning, formally and continuously." />
        <div className="relative mx-auto max-w-3xl">
          <div className="absolute bottom-0 left-[19px] top-0 w-px bg-titanium/15" aria-hidden />
          <motion.div className="absolute bottom-0 left-[19px] top-0 w-px origin-top bg-gradient-to-b from-accent via-silver to-transparent" style={{ scaleY: fill }} aria-hidden />
          <ol ref={line} className="space-y-10">
            <Reveal as="li" className="relative pl-14">
              <span className="absolute left-0 top-2 flex h-10 w-10 items-center justify-center rounded-full border border-silver/50 bg-obsidian text-silver shadow-[0_0_20px_-4px_#D4D4D4]">
                <GraduationCap size={18} aria-hidden />
              </span>
              <article className="glass rounded-2xl p-6">
                <p className="font-mono text-[11px] text-silver">Expected graduation: {education.expected}</p>
                <h3 className="mt-2 text-2xl font-medium text-platinum">{education.degree}</h3>
                <p className="mt-1 text-titanium">
                  {education.school}, {education.city}
                </p>
                <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Relevant areas">
                  {education.areas.map((a) => (
                    <li key={a} className="chip">{a}</li>
                  ))}
                </ul>
              </article>
            </Reveal>

            {certifications.map((c, i) => (
              <Reveal as="li" key={c.title} delay={0.08 * (i + 1)} className="relative pl-14">
                <span className="absolute left-0 top-2 flex h-10 w-10 items-center justify-center rounded-full border border-titanium/30 bg-obsidian text-titanium">
                  <Award size={18} aria-hidden />
                </span>
                <article className="glass grid gap-5 rounded-2xl p-6 sm:grid-cols-[1fr_180px]">
                  <div>
                    <p className="font-mono text-[11px] text-silver">{c.date}</p>
                    <h3 className="mt-2 text-xl font-medium text-platinum">{c.title}</h3>
                    <p className="mt-1 text-sm text-titanium">
                      {c.issuer} · {c.platform}
                    </p>
                    <div className="mt-4">
                      <LinkOrHint href={c.credentialUrl} hint="Credential URL" className="inline-flex items-center gap-1.5 text-sm text-silver hover:underline">
                        Verify credential <ExternalLink size={13} aria-hidden />
                      </LinkOrHint>
                    </div>
                  </div>
                  {c.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={c.image} alt={`${c.title} certificate`} loading="lazy" className="rounded-lg border border-white/10" />
                  ) : (
                    <Placeholder label="Certificate image" path="/public/gallery/certificates/" className="!p-3" />
                  )}
                </article>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
