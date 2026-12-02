import { RevealText, Reveal } from "./Reveal";
import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  intro,
  align = "left",
  className,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <header className={cn("mb-14 max-w-3xl", align === "center" && "mx-auto text-center", className)}>
      <Reveal>
        <p className="eyebrow mb-4">{eyebrow}</p>
      </Reveal>
      <RevealText text={title} className="metal-text text-4xl font-semibold leading-[1.05] sm:text-5xl md:text-6xl" />
      {intro && (
        <Reveal delay={0.15}>
          <p className="mt-6 text-base leading-relaxed text-slate sm:text-lg">{intro}</p>
        </Reveal>
      )}
    </header>
  );
}
