"use client";
import { AnimatePresence, motion, useInView } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { CheckCheck, Check } from "lucide-react";
import { BrowserFrame, DemoBadge } from "./BrowserFrame";

const themes = [
  { name: "Mono", bg: "#111111", bubble: "#3F3F46", panel: "#1A1A1A" },
  { name: "Cyan", bg: "#061a1f", bubble: "#0891b2", panel: "#0a252c" },
  { name: "Graphite", bg: "#141518", bubble: "#52525b", panel: "#1c1d21" },
  { name: "Forest", bg: "#08140f", bubble: "#15803d", panel: "#0d1f17" },
  { name: "Dusk", bg: "#160d1f", bubble: "#7c3aed", panel: "#201330" },
  { name: "Sand", bg: "#1a1610", bubble: "#3F3F46", panel: "#241e15" },
];

const script = [
  { me: false, text: "Is the deploy on Render live yet?" },
  { me: true, text: "Yep, CI just finished. Pushing the theme update next." },
  { me: false, text: "Nice, the typing indicator feels instant now 👌" },
  { me: true, text: "WebSockets + presence events. Try switching themes →" },
];

export function ChatDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-80px" });
  const [theme, setTheme] = useState(0);
  const [shown, setShown] = useState(0);
  const [typing, setTyping] = useState(false);
  const [read, setRead] = useState(false);

  useEffect(() => {
    if (!inView) return;
    let cancelled = false;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const run = (i: number) => {
      if (cancelled) return;
      if (i >= script.length) {
        timers.push(setTimeout(() => { setShown(0); setRead(false); setTheme((t) => (t + 1) % themes.length); run(0); }, 3000));
        return;
      }
      setTyping(true);
      setRead(false);
      timers.push(
        setTimeout(() => {
          setTyping(false);
          setShown(i + 1);
          timers.push(setTimeout(() => setRead(true), 600));
          timers.push(setTimeout(() => run(i + 1), 1500));
        }, 1100),
      );
    };
    run(shown >= script.length ? 0 : shown);
    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView]);

  const t = themes[theme];
  const nextIsMe = script[shown]?.me ?? false;

  return (
    <BrowserFrame url="chat.app / #general" badge={<DemoBadge>Interactive demo</DemoBadge>}>
      <div ref={ref} className="flex h-[340px] transition-colors duration-500" style={{ background: t.bg }}>
        <aside className="hidden w-40 shrink-0 flex-col gap-1 border-r border-white/5 p-3 sm:flex" style={{ background: t.panel }}>
          {["Aarav", "Group · Devs", "Meera"].map((n, i) => (
            <div key={n} className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-[11px] ${i === 0 ? "bg-white/[0.06] text-platinum" : "text-slate"}`}>
              <span className="relative h-5 w-5 rounded-full bg-white/10">
                {i !== 2 && <span className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full border border-black bg-zinc-300" />}
              </span>
              {n}
            </div>
          ))}
          <p className="mt-auto font-mono text-[9px] text-slate/70">● online presence</p>
        </aside>
        <div className="flex flex-1 flex-col">
          <div className="flex items-center gap-2 border-b border-white/5 px-4 py-2.5 text-xs text-platinum">
            Aarav <span className="font-mono text-[10px] text-zinc-300">online</span>
          </div>
          <div className="flex flex-1 flex-col justify-end gap-2 overflow-hidden p-4" aria-live="polite">
            <AnimatePresence initial={false}>
              {script.slice(0, shown).map((m, i) => (
                <motion.div
                  key={`${i}-${m.text}`}
                  initial={{ opacity: 0, y: 10, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  className={`max-w-[78%] rounded-2xl px-3 py-2 text-xs ${m.me ? "ml-auto rounded-br-sm text-white" : "rounded-bl-sm bg-white/[0.08] text-platinum"}`}
                  style={m.me ? { background: t.bubble } : undefined}
                >
                  {m.text}
                  {m.me && (
                    <span className="ml-2 inline-flex translate-y-0.5 opacity-80">
                      {read || i < shown - 1 ? <CheckCheck size={12} className="text-silver" aria-label="Read" /> : <Check size={12} aria-label="Delivered" />}
                    </span>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
            {typing && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={`flex w-fit gap-1 rounded-2xl px-3 py-2.5 ${nextIsMe ? "ml-auto" : ""} bg-white/[0.08]`} aria-label="Typing">
                {[0, 1, 2].map((d) => (
                  <motion.span key={d} className="h-1.5 w-1.5 rounded-full bg-titanium" animate={{ y: [0, -3, 0] }} transition={{ repeat: Infinity, duration: 0.8, delay: d * 0.15 }} />
                ))}
              </motion.div>
            )}
          </div>
          <div className="flex items-center gap-2 border-t border-white/5 px-3 py-2">
            <span className="font-mono text-[9px] text-slate">Theme</span>
            {themes.map((th, i) => (
              <button
                key={th.name}
                onClick={() => setTheme(i)}
                aria-label={`${th.name} theme`}
                aria-pressed={theme === i}
                className={`h-5 w-5 rounded-full border-2 transition ${theme === i ? "scale-110 border-white" : "border-transparent"}`}
                style={{ background: `linear-gradient(135deg, ${th.bg} 50%, ${th.bubble} 50%)` }}
              />
            ))}
            <span className="ml-auto font-mono text-[9px] text-slate/70">6 of ~32 themes</span>
          </div>
        </div>
      </div>
    </BrowserFrame>
  );
}
