"use client";
import { motion } from "framer-motion";
import { useState } from "react";
import { Globe, Cloud, Shuffle, Cpu, Server, Database, Check, type LucideIcon } from "lucide-react";
import { infrastructure } from "@/content/portfolio";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { cn } from "@/lib/utils";

const icons: Record<string, LucideIcon> = { user: Globe, cloudflare: Cloud, nginx: Shuffle, pi: Cpu, backend: Server, db: Database };

function Packets({ vertical, delay }: { vertical?: boolean; delay: number }) {
  return (
    <>
      {[0, 1].map((k) => (
        <span
          key={k}
          aria-hidden
          className={cn("motion-only absolute h-1.5 w-1.5 rounded-full bg-silver shadow-[0_0_10px_#D4D4D4]", vertical ? "left-1/2 -translate-x-1/2" : "top-1/2 -translate-y-1/2")}
          style={{ animation: `${vertical ? "packet-y" : "packet-x"} 2.4s linear ${delay + k * 1.2}s infinite` }}
        />
      ))}
    </>
  );
}

const nginxConf = `# representative reverse-proxy config
server {
  listen 80;
  server_name app.example.com;

  location / {
    root /var/www/app/dist;
    try_files $uri /index.html;
  }

  location /api/ {
    proxy_pass http://127.0.0.1:5000;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
  }
}`;

const tunnelConf = `# representative cloudflared ingress
tunnel: <tunnel-id>
ingress:
  - hostname: app.example.com
    service: http://localhost:80
  - service: http_status:404`;

export function Infrastructure() {
  const [sel, setSel] = useState(infrastructure.pipeline[1].id);
  const s = infrastructure.pipeline.find((p) => p.id === sel)!;
  return (
    <section id="infrastructure" aria-label="From code to infrastructure" className="relative py-28 sm:py-36">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,rgba(212,212,212,0.06),transparent_60%)]" />
      <div className="container-site relative">
        <SectionHeading
          eyebrow="05 — Infrastructure"
          title="From Code to Infrastructure"
          intro="Shipping doesn't stop at the frontend. This is the path a request takes through a self-hosted application like FinCore ERP, from the visitor's browser to the database on a Raspberry Pi."
        />

        <Reveal>
          <div className="glass rounded-[28px] p-6 sm:p-10">
            <ol className="flex flex-col items-stretch md:flex-row md:items-center" aria-label="Request path">
              {infrastructure.pipeline.map((n, i) => {
                const Icon = icons[n.id] ?? Server;
                const active = sel === n.id;
                return (
                  <li key={n.id} className="flex flex-col items-center md:flex-1 md:flex-row">
                    <button
                      onClick={() => setSel(n.id)}
                      onMouseEnter={() => setSel(n.id)}
                      aria-pressed={active}
                      className={cn(
                        "group relative flex w-full shrink-0 items-center gap-3 rounded-2xl border px-4 py-3 text-left transition md:w-auto md:flex-col md:px-5 md:py-4 md:text-center",
                        active ? "border-silver/60 bg-silver/[0.07] shadow-[0_0_30px_-10px_#D4D4D4]" : "border-titanium/15 bg-midnight/60 hover:border-titanium/35",
                      )}
                    >
                      <span className={cn("flex h-10 w-10 items-center justify-center rounded-xl border transition", active ? "border-silver/50 text-silver" : "border-titanium/15 text-titanium")}>
                        <Icon size={18} aria-hidden />
                      </span>
                      <span className="font-display text-sm font-medium text-platinum">{n.label}</span>
                    </button>
                    {i < infrastructure.pipeline.length - 1 && (
                      <>
                        <div className="relative my-1 h-10 w-px bg-titanium/20 md:hidden">
                          <Packets vertical delay={i * 0.4} />
                        </div>
                        <div className="relative mx-1 hidden h-px min-w-[16px] flex-1 bg-titanium/20 md:block">
                          <Packets delay={i * 0.4} />
                        </div>
                      </>
                    )}
                  </li>
                );
              })}
            </ol>
            <motion.p key={s.id} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="mt-8 text-center text-slate" aria-live="polite">
              <span className="font-medium text-platinum">{s.label}</span> · {s.detail}
            </motion.p>
          </div>
        </Reveal>

        <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          <Reveal>
            <ul className="grid h-full gap-2 sm:grid-cols-2 lg:grid-cols-1">
              {infrastructure.highlights.map((h) => (
                <li key={h} className="neu flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-titanium">
                  <Check size={14} className="text-silver" aria-hidden /> {h}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="overflow-hidden rounded-2xl border border-titanium/15 bg-[#0A0A0A]">
              <div className="flex items-center justify-between border-b border-white/5 px-4 py-2 font-mono text-[10px] text-slate">
                <span>/etc/nginx/sites-available/app</span>
                <span className="demo-badge">Representative</span>
              </div>
              <pre className="overflow-x-auto p-4 font-mono text-[11.5px] leading-relaxed text-titanium"><code>{nginxConf}</code></pre>
              <div className="border-y border-white/5 px-4 py-2 font-mono text-[10px] text-slate">~/.cloudflared/config.yml</div>
              <pre className="overflow-x-auto p-4 font-mono text-[11.5px] leading-relaxed text-titanium"><code>{tunnelConf}</code></pre>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
