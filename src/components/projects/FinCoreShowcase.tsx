"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Bot, FileText, FileSpreadsheet, TrendingUp, AlertTriangle } from "lucide-react";
import { BrowserFrame, DemoBadge } from "./BrowserFrame";
import { useLive, useTicker, useClock, smoothPath } from "./useLive";

/* ── Live dashboard preview (DEMONSTRATION — sample data, not real figures) ── */
const CUSTOMERS = ["Acme Corp", "Northwind", "Globex", "Initech", "Umbrella Ltd", "Stark Retail", "Wayne Logistics"];
const QA = [
  { q: "Why did MRR dip last week?", a: "3 invoices were billed below plan price. Flagged as possible revenue leakage.", warn: true },
  { q: "Forecast ARR for next quarter?", a: "At the current growth rate, ARR trends ~4% higher next quarter.", warn: false },
  { q: "Generate the CFO audit report", a: "Compiling 12 pages of metrics… PDF and Excel exports are ready.", warn: false },
  { q: "Which plan grows fastest?", a: "Growth plan: +6.1% MoM, ahead of Starter and Enterprise.", warn: false },
];
type Tx = { id: number; who: string; amt: number; status: "paid" | "pending" | "flagged" };

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const seedSeries = () => {
  const out: number[] = [];
  let v = 46;
  for (let i = 0; i < 28; i++) out.push((v += rnd(-1.2, 1.8)));
  return out;
};

function Sparkline({ values, className }: { values: number[]; className?: string }) {
  const min = Math.min(...values), max = Math.max(...values);
  const { d } = smoothPath(values, min, max, 10);
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className={className} aria-hidden>
      <motion.path d={d} animate={{ d }} transition={{ duration: 0.8, ease: "easeInOut" }} fill="none" stroke="currentColor" strokeWidth="6" vectorEffect="non-scaling-stroke" style={{ strokeWidth: 1.4 }} />
    </svg>
  );
}

export function FinCoreDashboard() {
  const { ref, live, inView } = useLive();
  const [data, setData] = useState<number[]>(() => Array(28).fill(46));
  const [plans, setPlans] = useState([38, 64, 82]);
  const [txs, setTxs] = useState<Tx[]>([]);
  const [leaks, setLeaks] = useState(2);
  const [qa, setQa] = useState(0);
  const [phase, setPhase] = useState<"q" | "typing" | "a">("q");
  const [hover, setHover] = useState<number | null>(null);
  const nextId = useRef(2041);
  const clock = useClock(live);

  // seed on mount (client only, avoids hydration mismatch)
  useEffect(() => setData(seedSeries()), []);

  // stream the revenue series
  useTicker(live, 1300, () => {
    setData((d) => [...d.slice(1), Math.max(30, d[d.length - 1] + rnd(-1.4, 2.0))]);
    setPlans((p) => p.map((v) => Math.min(96, Math.max(18, v + rnd(-7, 7)))));
  });
  // transactions feed
  useTicker(live, 2100, () => {
    const r = Math.random();
    const status: Tx["status"] = r < 0.14 ? "flagged" : r < 0.38 ? "pending" : "paid";
    if (status === "flagged") setLeaks((l) => l + 1);
    setTxs((t) => [{ id: nextId.current++, who: CUSTOMERS[Math.floor(Math.random() * CUSTOMERS.length)], amt: Math.round(rnd(4, 60)) * 250, status }, ...t].slice(0, 4));
  });
  // AI assistant conversation loop
  useTicker(live, 1700, () => {
    if (phase === "q") setPhase("typing");
    else if (phase === "typing") setPhase("a");
    else {
      setQa((qa + 1) % QA.length);
      setPhase("q");
    }
  });

  const mrr = data[data.length - 1];
  const prev = data[data.length - 8];
  const growth = ((mrr - prev) / prev) * 100;
  const min = Math.min(...data) - 2, max = Math.max(...data) + 2;
  const { d, pts } = smoothPath(data, min, max);
  const head = pts[pts.length - 1];
  const area = `${d} L 100 100 L 0 100 Z`;
  const hv = hover !== null ? { v: data[hover], p: pts[hover] } : null;
  const cur = QA[qa];

  return (
    <BrowserFrame
      url="fincore.local / dashboard"
      badge={
        <span className="flex items-center gap-2">
          <span className="hidden items-center gap-1.5 font-mono text-[9px] text-platinum sm:flex">
            <span className="relative flex h-1.5 w-1.5">
              <span className={`absolute inline-flex h-full w-full rounded-full bg-white ${live ? "animate-ping" : ""}`} />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-white" />
            </span>
            LIVE {clock}
          </span>
          <DemoBadge>Demo · sample data</DemoBadge>
        </span>
      }
    >
      <div ref={ref} className="grid gap-3 p-4 sm:grid-cols-[1fr_200px]">
        <div className="min-w-0 space-y-3">
          {/* KPI tiles with sparklines */}
          <div className="grid grid-cols-3 gap-2.5">
            {[
              { k: "MRR", v: `₹${mrr.toFixed(1)}k`, d: `${growth >= 0 ? "+" : ""}${growth.toFixed(1)}%`, s: data.slice(-12) },
              { k: "ARR", v: `₹${((mrr * 12) / 100).toFixed(2)}L`, d: `${growth >= 0 ? "+" : ""}${growth.toFixed(1)}%`, s: data.slice(-12).map((x) => x * 12) },
              { k: "Leakage", v: String(leaks), d: "flags", s: null },
            ].map((t) => (
              <div key={t.k} className="relative overflow-hidden rounded-xl border border-white/5 bg-white/[0.025] p-2.5">
                <p className="font-mono text-[9px] uppercase tracking-wider text-slate">{t.k}</p>
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.p key={t.v} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -8, opacity: 0 }} transition={{ duration: 0.35 }} className="mt-0.5 font-display text-base font-semibold text-platinum sm:text-lg">
                    {t.v}
                  </motion.p>
                </AnimatePresence>
                <p className="flex items-center gap-1 font-mono text-[9px] text-silver">
                  {t.s ? <TrendingUp size={9} aria-hidden /> : <AlertTriangle size={9} aria-hidden />} {t.d}
                </p>
                {t.s && <Sparkline values={t.s} className="absolute right-2 top-2 h-4 w-10 text-white/50" />}
              </div>
            ))}
          </div>

          {/* Streaming revenue chart with hover crosshair */}
          <div className="rounded-xl border border-white/5 bg-white/[0.02] p-3">
            <div className="mb-1 flex justify-between font-mono text-[9px] text-slate">
              <span>MRR · streaming</span>
              <span>{hv ? `₹${hv.v.toFixed(1)}k` : "hover to inspect"}</span>
            </div>
            <div
              className="relative"
              onMouseMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                setHover(Math.round(((e.clientX - r.left) / r.width) * (data.length - 1)));
              }}
              onMouseLeave={() => setHover(null)}
            >
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-32 w-full" role="img" aria-label="Streaming MRR chart with sample data">
                <defs>
                  <linearGradient id="fc-fill" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0" stopColor="#FFFFFF" stopOpacity=".28" />
                    <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {[20, 40, 60, 80].map((y) => (
                  <line key={y} x1="0" x2="100" y1={y} y2={y} stroke="#ffffff" strokeOpacity=".05" strokeWidth=".4" vectorEffect="non-scaling-stroke" />
                ))}
                {Array.from({ length: 10 }).map((_, i) => (
                  <line key={i} x1={i * 11.1} x2={i * 11.1} y1="0" y2="100" stroke="#ffffff" strokeOpacity=".03" strokeWidth=".4" vectorEffect="non-scaling-stroke" />
                ))}
                <motion.path d={area} animate={{ d: area }} transition={{ duration: 1.1, ease: "easeInOut" }} fill="url(#fc-fill)" />
                <motion.path d={d} animate={{ d }} transition={{ duration: 1.1, ease: "easeInOut" }} fill="none" stroke="#FFFFFF" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
                {hv && <line x1={hv.p[0]} x2={hv.p[0]} y1="0" y2="100" stroke="#ffffff" strokeOpacity=".35" strokeDasharray="2 2" strokeWidth=".6" vectorEffect="non-scaling-stroke" />}
              </svg>
              {/* glowing head + hover marker (HTML so they stay round) */}
              <motion.span
                className="pointer-events-none absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_12px_#fff]"
                animate={{ left: `${head[0]}%`, top: `${head[1]}%` }}
                transition={{ duration: 1.1, ease: "easeInOut" }}
              >
                {live && <span className="absolute inset-0 animate-ping rounded-full bg-white/70" />}
              </motion.span>
              {hv && (
                <span className="pointer-events-none absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-black" style={{ left: `${hv.p[0]}%`, top: `${hv.p[1]}%` }} />
              )}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {/* Revenue by plan — animated bars */}
            <div className="rounded-xl border border-white/5 bg-white/[0.02] p-3">
              <p className="mb-2 font-mono text-[9px] text-slate">Revenue by plan</p>
              {["Starter", "Growth", "Enterprise"].map((n, i) => (
                <div key={n} className="mb-1.5 flex items-center gap-2">
                  <span className="w-14 font-mono text-[9px] text-titanium">{n}</span>
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/5">
                    <motion.div className="h-full rounded-full bg-gradient-to-r from-white/40 to-white" animate={{ width: `${plans[i]}%` }} transition={{ duration: 1, ease: "easeInOut" }} />
                  </div>
                  <span className="w-7 text-right font-mono text-[9px] text-silver">{Math.round(plans[i])}%</span>
                </div>
              ))}
            </div>
            {/* Live transaction feed */}
            <div className="rounded-xl border border-white/5 bg-white/[0.02] p-3">
              <p className="mb-2 font-mono text-[9px] text-slate">Transactions</p>
              <ul className="space-y-1 text-[10px]" aria-live="off">
                <AnimatePresence initial={false}>
                  {txs.map((t) => (
                    <motion.li key={t.id} layout initial={{ opacity: 0, x: -10, height: 0 }} animate={{ opacity: 1, x: 0, height: "auto" }} exit={{ opacity: 0 }} className="flex items-center justify-between gap-2">
                      <span className="truncate text-titanium">INV-{t.id} · {t.who}</span>
                      <span className={`shrink-0 rounded px-1 font-mono text-[8px] uppercase ${t.status === "flagged" ? "bg-white text-black" : t.status === "pending" ? "border border-white/30 text-silver" : "text-slate"}`}>
                        {t.status === "flagged" ? "leak?" : t.status}
                      </span>
                    </motion.li>
                  ))}
                </AnimatePresence>
                {!txs.length && <li className="text-slate/60">waiting for events…</li>}
              </ul>
            </div>
          </div>
        </div>

        {/* AI assistant */}
        <div className="flex min-h-[200px] flex-col rounded-xl border border-white/5 bg-white/[0.02] p-3">
          <p className="mb-2 flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-wider text-slate">
            <Bot size={11} className="text-silver" aria-hidden /> AI assistant
          </p>
          <div className="flex flex-1 flex-col justify-end gap-2 text-[11px]">
            <AnimatePresence mode="popLayout">
              <motion.p key={`q${qa}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="ml-auto w-fit max-w-[92%] rounded-lg rounded-br-sm bg-white px-2.5 py-1.5 text-black">
                {cur.q}
              </motion.p>
              {phase === "typing" && (
                <motion.div key={`t${qa}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex w-fit gap-1 rounded-lg bg-white/[0.07] px-2.5 py-2">
                  {[0, 1, 2].map((i) => (
                    <motion.span key={i} className="h-1 w-1 rounded-full bg-white/70" animate={{ y: [0, -3, 0] }} transition={{ repeat: Infinity, duration: 0.7, delay: i * 0.12 }} />
                  ))}
                </motion.div>
              )}
              {phase === "a" && (
                <motion.div key={`a${qa}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="w-fit max-w-[95%] rounded-lg rounded-bl-sm bg-white/[0.07] px-2.5 py-1.5 text-titanium">
                  {cur.warn && (
                    <span className="mb-1 flex items-center gap-1 text-platinum">
                      <AlertTriangle size={10} aria-hidden /> Leakage diagnostic
                    </span>
                  )}
                  {cur.a}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <div className="mt-3 flex flex-wrap gap-1">
            <span className="chip !px-2 !py-0.5 !text-[9px]"><FileText size={9} aria-hidden /> PDF</span>
            <span className="chip !px-2 !py-0.5 !text-[9px]"><FileSpreadsheet size={9} aria-hidden /> Excel</span>
          </div>
          <p className="mt-2 font-mono text-[8px] leading-snug text-slate/60">{inView ? "Illustrative UI · sample data" : ""}</p>
        </div>
      </div>
    </BrowserFrame>
  );
}

/* ── Interactive architecture diagram ─────────────────────────────────────── */
type Node = { id: string; label: string; sub: string; x: number; y: number; detail: string };
const nodes: Node[] = [
  { id: "user", label: "Browser", sub: "User", x: 60, y: 220, detail: "Users reach FinCore over HTTPS through Cloudflare's edge." },
  { id: "cf", label: "Cloudflare", sub: "Tunnel", x: 190, y: 220, detail: "Cloudflare Tunnel routes edge traffic to the Pi without exposing inbound ports." },
  { id: "nginx", label: "Nginx", sub: "Reverse proxy", x: 345, y: 220, detail: "Serves the built React app and proxies /api requests to Express." },
  { id: "fe", label: "React 18", sub: "Vite build", x: 500, y: 90, detail: "Single-page frontend: dashboards, ERP workflows and the chat assistant UI." },
  { id: "api", label: "Express", sub: "Node.js API", x: 500, y: 220, detail: "REST API for financial workflows, SaaS metrics (ARR/MRR) and reporting." },
  { id: "ai", label: "AI Assistant", sub: "Insights", x: 665, y: 90, detail: "Answers financial questions and runs revenue-leakage diagnostics on transactions." },
  { id: "mongo", label: "MongoDB", sub: "Primary", x: 665, y: 220, detail: "Primary data store for financial records." },
  { id: "sqlite", label: "SQLite", sub: "Fallback", x: 665, y: 345, detail: "Local fallback store that keeps the API serving when the primary is unavailable." },
  { id: "reports", label: "Reports", sub: "PDF · Excel", x: 500, y: 345, detail: "CFO Audit Report Generator compiling multi-page metrics into PDF and Excel." },
];
const edges: [string, string, boolean?][] = [
  ["user", "cf"], ["cf", "nginx"], ["nginx", "fe"], ["nginx", "api"], ["api", "ai"], ["api", "mongo"], ["api", "sqlite", true], ["api", "reports"],
];
const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));

export function FinCoreArchitecture() {
  const [sel, setSel] = useState<string>("api");
  const related = new Set(edges.filter(([a, b]) => a === sel || b === sel).flat().filter((x): x is string => typeof x === "string"));
  const s = byId[sel];
  return (
    <div className="glass rounded-2xl p-4 sm:p-6">
      <div className="mb-3 flex items-center justify-between">
        <p className="eyebrow !text-[10px]">System architecture</p>
        <p className="font-mono text-[10px] text-slate">Select a node</p>
      </div>
      <div className="relative w-full" style={{ aspectRatio: "800 / 430" }}>
        <svg viewBox="0 0 800 430" className="absolute inset-0 h-full w-full" aria-hidden>
          <rect x="275" y="30" width="510" height="380" rx="18" fill="rgba(245,245,245,0.04)" stroke="#F5F5F5" strokeOpacity=".35" strokeDasharray="4 6" />
          <text x="295" y="56" fill="#A1A1A1" fontSize="11" fontFamily="var(--font-mono)">RASPBERRY PI · LINUX · SELF-HOSTED</text>
          {edges.map(([a, b, fallback]) => {
            const A = byId[a], B = byId[b];
            const on = a === sel || b === sel;
            const d = A.y === B.y ? `M ${A.x} ${A.y} H ${B.x}` : `M ${A.x} ${A.y} H ${(A.x + B.x) / 2} V ${B.y} H ${B.x}`;
            return (
              <g key={a + b}>
                <path d={d} fill="none" stroke={on ? "#F5F5F5" : "#262626"} strokeWidth={on ? 1.8 : 1.2} strokeDasharray={fallback ? "5 5" : undefined} />
                <path d={d} fill="none" stroke="#D4D4D4" strokeWidth="2" strokeDasharray="6 90" className="motion-only" style={{ animation: `dash ${fallback ? 3.2 : 2}s linear infinite`, opacity: on ? 1 : 0.45 }} />
              </g>
            );
          })}
        </svg>
        {nodes.map((n) => {
          const active = n.id === sel;
          const rel = related.has(n.id);
          return (
            <button
              key={n.id}
              onClick={() => setSel(n.id)}
              aria-pressed={active}
              style={{ left: `${(n.x / 800) * 100}%`, top: `${(n.y / 430) * 100}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-xl border px-2 py-1.5 text-center backdrop-blur transition-all sm:px-3 sm:py-2 ${
                active ? "border-silver/70 bg-silver/10 shadow-[0_0_24px_-6px_#D4D4D4]" : rel ? "border-accent/50 bg-midnight/90" : "border-titanium/15 bg-midnight/90 hover:border-titanium/40"
              }`}
            >
              <span className="block whitespace-nowrap font-display text-[10px] font-medium text-platinum sm:text-xs">{n.label}</span>
              <span className="hidden whitespace-nowrap font-mono text-[9px] text-slate sm:block">{n.sub}</span>
            </button>
          );
        })}
      </div>
      <motion.p key={sel} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="mt-4 min-h-[2.5rem] text-sm text-slate" aria-live="polite">
        <span className="font-medium text-platinum">{s.label}:</span> {s.detail}
      </motion.p>
    </div>
  );
}
