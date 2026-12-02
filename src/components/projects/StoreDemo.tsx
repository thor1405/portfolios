"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useRef, useState } from "react";
import { ShoppingCart, Star, X, Headphones, Keyboard, Watch, Speaker, CircleCheck, type LucideIcon } from "lucide-react";
import { BrowserFrame, DemoBadge } from "./BrowserFrame";
import { useLive, useTicker, smoothPath } from "./useLive";

const products: { id: number; name: string; cat: string; price: number; rating: number; icon: LucideIcon }[] = [
  { id: 1, name: "Wireless Earbuds", cat: "Audio", price: 2499, rating: 4.5, icon: Headphones },
  { id: 2, name: "Mechanical Keyboard", cat: "Accessories", price: 3999, rating: 4.7, icon: Keyboard },
  { id: 3, name: "Smart Watch", cat: "Wearables", price: 5499, rating: 4.3, icon: Watch },
  { id: 4, name: "Bluetooth Speaker", cat: "Audio", price: 1899, rating: 4.4, icon: Speaker },
];
const cats = ["All", "Audio", "Accessories", "Wearables"];
const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export function StoreDemo() {
  const { ref, live } = useLive();
  const [cat, setCat] = useState("All");
  const [cart, setCart] = useState<number[]>([]);
  const [open, setOpen] = useState(false);
  const [stock, setStock] = useState<Record<number, number>>({ 1: 18, 2: 9, 3: 6, 4: 22 });
  const [trending, setTrending] = useState(2);
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  const [orders, setOrders] = useState<number[]>([3, 4, 3, 5, 6, 5, 7, 6, 8, 7]);
  const orderNo = useRef(1040);

  const list = products.filter((p) => cat === "All" || p.cat === cat);
  const items = cart.map((id) => products.find((p) => p.id === id)!);
  const total = items.reduce((s, p) => s + p.price, 0);

  // Simulated store traffic: orders decrement stock (inventory sync), restock when empty.
  useTicker(live, 2600, () => {
    const p = products[Math.floor(Math.random() * products.length)];
    const left = stock[p.id];
    if (left <= 1) {
      setStock((s) => ({ ...s, [p.id]: 20 }));
      setToast({ id: orderNo.current, text: `Stock alert resolved · ${p.name} restocked` });
      return;
    }
    orderNo.current++;
    setStock((s) => ({ ...s, [p.id]: s[p.id] - 1 }));
    setTrending(p.id);
    setToast({ id: orderNo.current, text: `Order #${orderNo.current} · ${p.name} · paid` });
    setOrders((o) => [...o.slice(1), Math.max(1, o[o.length - 1] + Math.round(Math.random() * 4 - 1.5))]);
  });

  const add = (id: number) => {
    setCart((c) => [...c, id]);
  };

  const { d } = smoothPath(orders, Math.min(...orders) - 1, Math.max(...orders) + 1, 12);

  return (
    <BrowserFrame url="store.app / shop" badge={<DemoBadge>Live demo · sample data</DemoBadge>}>
      <div ref={ref} className="relative min-h-[340px] overflow-hidden p-4">
        <div className="mb-3 flex items-center gap-2">
          <div className="no-scrollbar flex gap-1 overflow-x-auto">
            {cats.map((c) => (
              <button key={c} onClick={() => setCat(c)} aria-pressed={cat === c} className={`whitespace-nowrap rounded-full px-3 py-1 text-[11px] transition ${cat === c ? "bg-platinum text-obsidian" : "bg-white/[0.04] text-slate hover:text-platinum"}`}>
                {c}
              </button>
            ))}
          </div>
          <motion.button
            key={cart.length}
            animate={cart.length ? { rotate: [0, -12, 10, 0], scale: [1, 1.15, 1] } : {}}
            transition={{ duration: 0.45 }}
            onClick={() => setOpen(true)}
            className="relative ml-auto rounded-full bg-white/[0.05] p-2 text-platinum"
            aria-label={`Open cart, ${cart.length} items`}
          >
            <ShoppingCart size={14} />
            {cart.length > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-white px-1 font-mono text-[9px] text-black">{cart.length}</span>
            )}
          </motion.button>
        </div>

        <motion.div layout className="grid grid-cols-2 gap-3">
          <AnimatePresence mode="popLayout">
            {list.map((p, idx) => {
              const Icon = p.icon;
              const left = stock[p.id];
              return (
                <motion.div layout key={p.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} whileHover={{ y: -3 }} className="group relative rounded-xl border border-white/5 bg-white/[0.025] p-2.5">
                  <div className="relative mb-2 flex h-12 items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br from-white/[0.08] to-white/[0.01]">
                    <motion.span animate={live ? { y: [0, -4, 0], rotate: [0, idx % 2 ? 4 : -4, 0] } : {}} transition={{ repeat: Infinity, duration: 3 + idx * 0.4, ease: "easeInOut" }}>
                      <Icon size={26} strokeWidth={1.4} className="text-platinum" aria-hidden />
                    </motion.span>
                    {live && (
                      <motion.span
                        aria-hidden
                        className="absolute inset-y-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/15 to-transparent"
                        animate={{ left: ["-40%", "140%"] }}
                        transition={{ repeat: Infinity, duration: 2.6, delay: idx * 0.5, repeatDelay: 2.5 }}
                      />
                    )}
                    <AnimatePresence>
                      {trending === p.id && (
                        <motion.span initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="absolute left-1.5 top-1.5 rounded bg-white px-1.5 py-0.5 font-mono text-[8px] uppercase text-black">
                          Trending
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </div>
                  <p className="truncate text-[11px] text-platinum">{p.name}</p>
                  <div className="mt-1 flex items-center justify-between">
                    <span className="font-mono text-[10px] text-titanium">{inr(p.price)}</span>
                    <span className="flex items-center gap-0.5 text-[9px] text-zinc-200"><Star size={9} fill="currentColor" aria-hidden />{p.rating}</span>
                  </div>
                  <motion.p key={left} initial={{ opacity: 0.2 }} animate={{ opacity: 1 }} className={`mt-1 font-mono text-[9px] ${left <= 5 ? "text-platinum" : "text-slate"}`}>
                    {left <= 5 ? `Only ${left} left` : `${left} in stock`}
                  </motion.p>
                  <motion.button whileTap={{ scale: 0.94 }} onClick={() => add(p.id)} className="mt-1 w-full rounded-md bg-white/90 py-1 text-[10px] text-black transition hover:bg-white">
                    Add to cart
                  </motion.button>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>

        {/* live orders strip */}
        <div className="mt-3 flex items-center gap-3 rounded-lg border border-white/5 bg-black/60 px-3 py-1.5">
          <span className="font-mono text-[9px] text-slate">Orders/min</span>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-5 flex-1" aria-hidden>
            <motion.path d={d} animate={{ d }} transition={{ duration: 0.9 }} fill="none" stroke="#fff" strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
          </svg>
          <span className="font-mono text-[10px] text-platinum">{orders[orders.length - 1]}</span>
        </div>

        <AnimatePresence>
          {toast && (
            <motion.div
              key={toast.id + toast.text}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute bottom-12 left-1/2 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/15 bg-black/85 px-3 py-1 text-[10px] text-platinum backdrop-blur"
              aria-live="off"
            >
              <CircleCheck size={11} aria-hidden /> {toast.text}
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {open && (
            <motion.div initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", damping: 26, stiffness: 260 }} className="absolute inset-y-0 right-0 z-10 flex w-60 flex-col border-l border-white/10 bg-midnight/95 p-4 backdrop-blur" role="dialog" aria-label="Cart">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-xs font-medium text-platinum">Cart</p>
                <button onClick={() => setOpen(false)} aria-label="Close cart" className="text-slate hover:text-platinum"><X size={14} /></button>
              </div>
              <ul className="flex-1 space-y-2 overflow-auto text-[11px]">
                {items.length === 0 && <li className="text-slate">Cart is empty.</li>}
                {items.map((p, i) => (
                  <motion.li key={i} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="flex justify-between text-titanium">
                    <span className="truncate">{p.name}</span>
                    <span className="font-mono">{inr(p.price)}</span>
                  </motion.li>
                ))}
              </ul>
              <div className="mt-3 border-t border-white/10 pt-3">
                <div className="mb-2 flex justify-between text-xs text-platinum"><span>Total</span><span className="font-mono">{inr(total)}</span></div>
                <button disabled className="w-full cursor-not-allowed rounded-md bg-white/10 py-1.5 text-[10px] text-slate" title="Payments are disabled in this demo">
                  Checkout via Razorpay (disabled in demo)
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </BrowserFrame>
  );
}
