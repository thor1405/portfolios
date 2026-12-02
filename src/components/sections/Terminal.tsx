"use client";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { profile, about, projects, hardware, education, certifications, tech, techCategories } from "@/content/portfolio";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/** Predefined commands only. Nothing typed here is ever executed. */
const commands: Record<string, { desc: string; run: () => string[] }> = {
  help: {
    desc: "List available commands",
    run: () => ["Available commands:", ...Object.entries(commands).map(([k, v]) => `  ${k.padEnd(10)} ${v.desc}`), "", "Tip: ↑/↓ for history, Tab to autocomplete."],
  },
  about: { desc: "Who I am", run: () => [profile.name, profile.roles.join(" | "), "", ...about.paragraphs] },
  skills: {
    desc: "Technology stack by category",
    run: () => techCategories.flatMap((c) => [`[${c.label}]`, "  " + tech.filter((t) => t.category === c.id).map((t) => t.name).join(", "), ""]),
  },
  projects: {
    desc: "Featured projects",
    run: () => projects.flatMap((p) => [`${p.index}  ${p.title} — ${p.subtitle}`, `    ${p.period}`, `    stack: ${p.stack.join(", ")}`, ""]),
  },
  hardware: {
    desc: "PCB design & hardware engineering",
    run: () => [
      `Tool: ${hardware.tool}`,
      "",
      "Capabilities:",
      ...hardware.capabilities.filter((c) => c.confirmed).map((c) => `  ✓ ${c.name}`),
      "",
      "Workflow:",
      "  " + hardware.workflow.map((w) => w.step).join(" → "),
    ],
  },
  education: {
    desc: "Degree and certifications",
    run: () => [
      `${education.degree}`,
      `  ${education.school}, ${education.city} — expected ${education.expected}`,
      "",
      "Certifications:",
      ...certifications.map((c) => `  • ${c.title} — ${c.issuer} (${c.platform}), ${c.date}`),
    ],
  },
  contact: {
    desc: "How to reach me",
    run: () => [
      `email     ${profile.email}`,
      `location  ${profile.location}`,
      ...(profile.linkedin ? [`linkedin  ${profile.linkedin}`] : []),
      ...(profile.github ? [`github    ${profile.github}`] : []),
      `resume    ${profile.resume}`,
    ],
  },
  clear: { desc: "Clear the screen", run: () => [] },
};

type Entry = { cmd: string; out: string[] };
const PROMPT = "visitor@johancolaco:~$";

export function Terminal() {
  const reduced = useReducedMotion();
  const [entries, setEntries] = useState<Entry[]>([{ cmd: "", out: ["Welcome to johancolaco.dev — interactive shell (read-only).", "Type 'help' to see available commands."] }]);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [hIdx, setHIdx] = useState(-1);
  const [typed, setTyped] = useState(Infinity);
  const inputRef = useRef<HTMLInputElement>(null);
  const scroller = useRef<HTMLDivElement>(null);

  const last = entries[entries.length - 1];
  const lastText = last.out.join("\n");

  // Typing animation for the newest output block.
  useEffect(() => {
    if (reduced) return setTyped(Infinity);
    setTyped(0);
    let raf = 0;
    const step = () => {
      setTyped((t) => {
        const n = t + Math.max(3, Math.ceil(lastText.length / 60));
        if (n < lastText.length) raf = requestAnimationFrame(step);
        return n;
      });
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [entries.length, lastText, reduced]);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight });
  }, [typed, entries.length]);

  const run = (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    if (cmd) setHistory((h) => [cmd, ...h].slice(0, 50));
    setHIdx(-1);
    setInput("");
    if (cmd === "clear") return setEntries([{ cmd: "", out: [] }]);
    if (!cmd) return setEntries((e) => [...e, { cmd: "", out: [] }]);
    const c = commands[cmd];
    setEntries((e) => [...e, { cmd, out: c ? c.run() : [`command not found: ${cmd}`, "Type 'help' for the list of commands."] }]);
  };

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") run(input);
    else if (e.key === "ArrowUp") {
      e.preventDefault();
      const i = Math.min(history.length - 1, hIdx + 1);
      if (history[i] !== undefined) {
        setHIdx(i);
        setInput(history[i]);
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const i = hIdx - 1;
      setHIdx(Math.max(-1, i));
      setInput(i >= 0 ? history[i] : "");
    } else if (e.key === "Tab") {
      const match = Object.keys(commands).filter((k) => k.startsWith(input.trim().toLowerCase()));
      if (input && match.length === 1) {
        e.preventDefault();
        setInput(match[0]);
      }
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      run("clear");
    }
  };

  return (
    <section id="terminal" aria-label="Interactive terminal" className="relative py-28 sm:py-36">
      <div className="container-site">
        <SectionHeading eyebrow="08 — Terminal" title="Prefer the command line?" intro="Explore the portfolio through a small read-only shell. It only understands the commands listed under help." />
        <Reveal y={40}>
          <div className="mx-auto max-w-4xl overflow-hidden rounded-2xl border border-titanium/15 bg-[#080808]/95 shadow-[0_40px_100px_-40px_rgba(245,245,245,0.45)]">
            <div className="flex items-center gap-3 border-b border-white/5 bg-white/[0.02] px-4 py-2.5">
              <div className="flex gap-1.5" aria-hidden>
                <span className="h-2.5 w-2.5 rounded-full bg-[#4A4A4A]/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#6A6A6A]/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#8A8A8A]/80" />
              </div>
              <p className="flex-1 text-center font-mono text-[11px] text-slate">visitor@johancolaco — zsh</p>
            </div>
            <div ref={scroller} className="h-[380px] overflow-y-auto p-5 font-mono text-[12.5px] leading-relaxed" onClick={() => inputRef.current?.focus()} data-lenis-prevent>
              <div role="log" aria-live="polite" aria-label="Terminal output">
                {entries.map((e, i) => {
                  const isLast = i === entries.length - 1;
                  const text = e.out.join("\n");
                  return (
                    <div key={i} className="mb-2">
                      {e.cmd !== "" && (
                        <p>
                          <span className="text-silver">{PROMPT}</span> <span className="text-platinum">{e.cmd}</span>
                        </p>
                      )}
                      {text && <pre className="whitespace-pre-wrap text-titanium">{isLast ? text.slice(0, typed) : text}</pre>}
                    </div>
                  );
                })}
              </div>
              <label className="flex items-center gap-2">
                <span className="shrink-0 text-silver">{PROMPT}</span>
                <span className="sr-only">Terminal command</span>
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={onKey}
                  spellCheck={false}
                  autoComplete="off"
                  autoCapitalize="off"
                  className="flex-1 bg-transparent text-platinum caret-silver outline-none"
                  aria-describedby="term-help"
                />
              </label>
            </div>
            <div className="flex flex-wrap gap-1.5 border-t border-white/5 px-4 py-3" id="term-help">
              {Object.keys(commands).map((k) => (
                <button key={k} onClick={() => run(k)} className="rounded-md border border-titanium/15 px-2 py-0.5 font-mono text-[11px] text-slate transition hover:border-silver/50 hover:text-platinum">
                  {k}
                </button>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
