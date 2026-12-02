"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useRef, useState } from "react";
import { Minus, Plus, AlertTriangle, PackagePlus, ShoppingBag } from "lucide-react";
import { BrowserFrame, DemoBadge } from "./BrowserFrame";
import { useLive, useTicker } from "./useLive";

const initial = [
  { name: "Paracetamol 500 mg", short: "PCM", cat: "Analgesic", stock: 140, min: 40 },
  { name: "Amoxicillin 250 mg", short: "AMX", cat: "Antibiotic", stock: 46, min: 30 },
  { name: "Cetirizine 10 mg", short: "CTZ", cat: "Antihistamine", stock: 28, min: 25 },
  { name: "ORS Sachet", short: "ORS", cat: "Rehydration", stock: 85, min: 20 },
];
const MAX = 150;

const tables = [
  { id: "medicine", name: "medicines", cols: ["id PK", "name", "category", "price", "stock_qty"], x: 4, y: 8 },
  { id: "customer", name: "customers", cols: ["id PK", "name", "phone", "address"], x: 66, y: 8 },
  { id: "sale", name: "sales", cols: ["id PK", "customer_id FK", "medicine_id FK", "qty", "date"], x: 35, y: 52 },
];

type Log = { id: number; kind: "sale" | "restock" | "alert"; text: string };

export function PharmacyDemo() {
  const { ref, live } = useLive();
  const [tab, setTab] = useState<"inventory" | "schema">("inventory");
  const [rows, setRows] = useState(initial);
  const [log, setLog] = useState<Log[]>([]);
  const [pulse, setPulse] = useState<number | null>(null);
  const logId = useRef(0);
  const sales = useRef(0);

  const push = (kind: Log["kind"], text: string) => setLog((l) => [{ id: logId.current++, kind, text }, ...l].slice(0, 3));
  const change = (i: number, d: number) => setRows((r) => r.map((x, j) => (j === i ? { ...x, stock: Math.max(0, Math.min(MAX, x.stock + d)) } : x)));

  // Simulated pharmacy activity: sales drain stock, low items trigger an alert and an automatic restock.
  useTicker(live, 1500, () => {
    const r = rows;
    const low = r.findIndex((x) => x.stock < x.min * 0.6);
    if (low >= 0 && Math.random() < 0.5) {
      setRows(r.map((x, j) => (j === low ? { ...x, stock: Math.min(MAX, x.stock + 60) } : x)));
      push("restock", `Restock received · ${r[low].name} +60`);
      setPulse(low);
      return;
    }
    const i = Math.floor(Math.random() * r.length);
    const qty = 2 + Math.floor(Math.random() * 7);
    const next = r.map((x, j) => (j === i ? { ...x, stock: Math.max(0, x.stock - qty) } : x));
    setRows(next);
    sales.current++;
    push("sale", `Sale #${1200 + sales.current} · ${r[i].name} ×${qty}`);
    if (next[i].stock < next[i].min && r[i].stock >= r[i].min) push("alert", `Low stock · ${r[i].name}`);
    setPulse(i);
  });

  return (
    <BrowserFrame url="pharmacy.local / inventory" badge={<DemoBadge>Live demo · sample data</DemoBadge>}>
      <div ref={ref} className="p-4">
        <div className="mb-3 flex items-center gap-1" role="tablist" aria-label="Pharmacy demo views">
          {(["inventory", "schema"] as const).map((t) => (
            <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`rounded-md px-3 py-1 font-mono text-[11px] capitalize ${tab === t ? "bg-white/10 text-platinum" : "text-slate hover:text-platinum"}`}>
              {t === "schema" ? "DB relationships" : t}
            </button>
          ))}
          <span className="ml-auto flex items-center gap-1.5 font-mono text-[9px] text-slate">
            <span className={`h-1.5 w-1.5 rounded-full bg-white ${live ? "animate-pulse" : "opacity-40"}`} /> {live ? "syncing" : "paused"}
          </span>
        </div>

        {tab === "inventory" ? (
          <div className="grid gap-3 sm:grid-cols-[1fr_130px]">
            <table className="w-full text-left text-[11px]">
              <thead className="font-mono text-[9px] uppercase tracking-wider text-slate">
                <tr>
                  <th className="pb-2 font-normal">Medicine</th>
                  <th className="pb-2 font-normal">Stock</th>
                  <th className="pb-2 text-right font-normal">Update</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => {
                  const low = r.stock < r.min;
                  return (
                    <motion.tr
                      key={r.name}
                      className="border-t border-white/5"
                      animate={{ backgroundColor: pulse === i ? ["rgba(255,255,255,0.08)", "rgba(255,255,255,0)"] : "rgba(255,255,255,0)" }}
                      transition={{ duration: 1.2 }}
                    >
                      <td className="py-2.5">
                        <p className="text-platinum">{r.name}</p>
                        <p className="text-[9px] text-slate">{r.cat}</p>
                      </td>
                      <td className="w-[40%]">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/5">
                            <motion.div className={`h-full rounded-full ${low ? "bg-white/40" : "bg-gradient-to-r from-white/50 to-white"}`} animate={{ width: `${(r.stock / MAX) * 100}%` }} transition={{ duration: 0.6 }} />
                          </div>
                          <motion.span key={r.stock} initial={{ opacity: 0.3 }} animate={{ opacity: 1 }} className="w-7 font-mono text-[10px] text-titanium">
                            {r.stock}
                          </motion.span>
                          {low && (
                            <motion.span animate={{ opacity: [1, 0.3, 1] }} transition={{ repeat: Infinity, duration: 1.2 }}>
                              <AlertTriangle size={11} className="text-white" aria-label="Low stock" />
                            </motion.span>
                          )}
                        </div>
                      </td>
                      <td className="text-right">
                        <button onClick={() => change(i, -5)} className="rounded p-1 text-slate hover:bg-white/5 hover:text-platinum" aria-label={`Dispense 5 ${r.name}`}><Minus size={12} /></button>
                        <button onClick={() => change(i, 10)} className="rounded p-1 text-slate hover:bg-white/5 hover:text-platinum" aria-label={`Restock 10 ${r.name}`}><Plus size={12} /></button>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>

            {/* availability chart */}
            <div className="rounded-xl border border-white/5 bg-white/[0.02] p-2.5">
              <p className="mb-2 font-mono text-[9px] text-slate">Availability</p>
              <div className="flex h-24 items-end justify-between gap-1.5">
                {rows.map((r) => (
                  <div key={r.name} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                    <div className="relative w-full flex-1">
                      <div className="absolute inset-x-0 border-t border-dashed border-white/25" style={{ bottom: `${(r.min / MAX) * 100}%` }} />
                      <motion.div
                        className={`absolute inset-x-0 bottom-0 rounded-t ${r.stock < r.min ? "bg-white/30" : "bg-gradient-to-t from-white/30 to-white"}`}
                        animate={{ height: `${(r.stock / MAX) * 100}%` }}
                        transition={{ type: "spring", stiffness: 120, damping: 18 }}
                      />
                    </div>
                    <span className="font-mono text-[8px] text-slate">{r.short}</span>
                  </div>
                ))}
              </div>
              <p className="mt-1.5 font-mono text-[8px] text-slate/70">- - reorder level</p>
            </div>

            {/* activity log */}
            <ul className="space-y-1 sm:col-span-2" aria-live="off">
              <AnimatePresence initial={false}>
                {log.map((l) => (
                  <motion.li key={l.id} layout initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex items-center gap-2 font-mono text-[10px] text-titanium">
                    {l.kind === "sale" ? <ShoppingBag size={10} aria-hidden /> : l.kind === "restock" ? <PackagePlus size={10} aria-hidden /> : <AlertTriangle size={10} className="text-white" aria-hidden />}
                    <span className={l.kind === "alert" ? "text-platinum" : undefined}>{l.text}</span>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </div>
        ) : (
          <div className="relative h-[230px]">
            <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
              {[["M 20 38 V 70 H 35", 0], ["M 82 34 V 70 H 65", 1]].map(([d, i]) => (
                <g key={String(d)}>
                  <path d={String(d)} stroke="#262626" strokeWidth="0.6" fill="none" vectorEffect="non-scaling-stroke" />
                  <path d={String(d)} stroke="#D4D4D4" strokeWidth="1.5" fill="none" strokeDasharray="4 92" vectorEffect="non-scaling-stroke" className="motion-only" style={{ animation: `dash ${2 + Number(i)}s linear infinite` }} />
                </g>
              ))}
            </svg>
            {tables.map((t) => (
              <div key={t.id} className="absolute w-[30%] rounded-lg border border-titanium/20 bg-midnight/95 text-[10px]" style={{ left: `${t.x}%`, top: `${t.y}%` }}>
                <p className="border-b border-white/5 px-2 py-1 font-mono text-silver">{t.name}</p>
                <ul className="px-2 py-1 font-mono text-slate">
                  {t.cols.map((c) => (
                    <li key={c} className={c.includes("PK") ? "text-platinum" : c.includes("FK") ? "text-accent" : undefined}>{c}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
        <p className="mt-3 font-mono text-[9px] text-slate/70">Illustrative recreation with simulated activity; schema simplified for presentation.</p>
      </div>
    </BrowserFrame>
  );
}
