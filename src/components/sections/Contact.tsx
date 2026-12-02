"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useState, type FormEvent } from "react";
import { Mail, MapPin, Download, Send, LoaderCircle, CircleCheck, AlertTriangle, Phone, ExternalLink } from "lucide-react";
import { profile } from "@/content/portfolio";
import { RevealText, Reveal } from "@/components/ui/Reveal";
import { LinkOrHint } from "@/components/ui/LinkOrHint";
import { BrandIcon } from "@/components/ui/BrandIcon";
import { cn } from "@/lib/utils";

type Fields = { name: string; email: string; subject: string; message: string; company: string };
type Status = "idle" | "sending" | "success" | "error" | "unconfigured";
const empty: Fields = { name: "", email: "", subject: "", message: "", company: "" };

function validate(f: Fields) {
  const e: Partial<Record<keyof Fields, string>> = {};
  if (f.name.trim().length < 2) e.name = "Please enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) e.email = "Please enter a valid email address.";
  if (f.subject.trim().length < 3) e.subject = "Please add a short subject.";
  if (f.message.trim().length < 20) e.message = "Please write at least 20 characters.";
  return e;
}

const inputCls =
  "w-full rounded-xl border bg-white/[0.03] px-4 py-3 text-sm text-platinum placeholder:text-slate/60 outline-none transition focus:border-silver/60 focus:bg-white/[0.05] focus:ring-2 focus:ring-silver/15";

export function Contact() {
  const [f, setF] = useState<Fields>(empty);
  const [touched, setTouched] = useState<Partial<Record<keyof Fields, boolean>>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [serverMsg, setServerMsg] = useState("");
  const errors = validate(f);

  const set = (k: keyof Fields) => (e: { target: { value: string } }) => setF((p) => ({ ...p, [k]: e.target.value }));
  const blur = (k: keyof Fields) => () => setTouched((t) => ({ ...t, [k]: true }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched({ name: true, email: true, subject: true, message: true });
    if (Object.keys(errors).length) return;
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setStatus("success");
        setF(empty);
        setTouched({});
      } else if (res.status === 503) {
        setStatus("unconfigured");
      } else {
        setServerMsg(data?.error ?? "Something went wrong.");
        setStatus("error");
      }
    } catch {
      setServerMsg("Network error. Please check your connection and try again.");
      setStatus("error");
    }
  };

  const mailto = `mailto:${profile.email}?subject=${encodeURIComponent(f.subject || "Hello from your portfolio")}&body=${encodeURIComponent(f.message ? `${f.message}\n\n— ${f.name}` : "")}`;

  const field = (k: keyof Fields, label: string, el: React.ReactNode) => (
    <div>
      <label htmlFor={`c-${k}`} className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-slate">
        {label}
      </label>
      {el}
      <AnimatePresence>
        {touched[k] && errors[k] && (
          <motion.p id={`c-${k}-err`} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mt-1.5 text-xs text-rose-300">
            {errors[k]}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
  const aria = (k: keyof Fields) => ({
    id: `c-${k}`,
    "aria-invalid": !!(touched[k] && errors[k]),
    "aria-describedby": touched[k] && errors[k] ? `c-${k}-err` : undefined,
    className: cn(inputCls, touched[k] && errors[k] ? "border-rose-400/50" : "border-titanium/15"),
  });

  return (
    <section id="contact" aria-label="Contact" className="relative overflow-hidden py-28 sm:py-40">
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[700px] bg-[radial-gradient(ellipse_at_bottom,rgba(245,245,245,0.18),transparent_60%)]" />
      <div className="container-site relative">
        <div className="grid gap-14 lg:grid-cols-[1fr_1.05fr]">
          <div>
            <Reveal>
              <p className="eyebrow mb-4">09 — Contact</p>
            </Reveal>
            <RevealText as="h2" text="Let's Engineer Something Extraordinary." className="metal-text text-5xl font-semibold leading-[1.02] sm:text-6xl lg:text-7xl" />
            <Reveal delay={0.15}>
              <p className="mt-6 max-w-md text-lg text-slate">Internships, collaborations, software or hardware projects. I&apos;d love to hear what you&apos;re building.</p>
            </Reveal>
            <Reveal delay={0.2}>
              <ul className="mt-10 space-y-3 text-sm">
                <li>
                  <a href={`mailto:${profile.email}`} className="group inline-flex items-center gap-3 text-platinum">
                    <span className="neu flex h-10 w-10 items-center justify-center rounded-xl text-silver"><Mail size={16} aria-hidden /></span>
                    <span className="border-b border-transparent transition group-hover:border-silver">{profile.email}</span>
                  </a>
                </li>
                {profile.showPhone && (
                  <li>
                    <a href={`tel:${profile.phone.replace(/\s/g, "")}`} className="inline-flex items-center gap-3 text-platinum">
                      <span className="neu flex h-10 w-10 items-center justify-center rounded-xl text-silver"><Phone size={16} aria-hidden /></span>
                      {profile.phone}
                    </a>
                  </li>
                )}
                <li className="inline-flex items-center gap-3 text-titanium">
                  <span className="neu flex h-10 w-10 items-center justify-center rounded-xl text-silver"><MapPin size={16} aria-hidden /></span>
                  {profile.location}
                </li>
              </ul>
              <div className="mt-8 flex flex-wrap gap-2">
                <LinkOrHint href={profile.linkedin} hint="LinkedIn URL" className="glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm text-platinum">
                  <span className="flex h-4 w-4 items-center justify-center rounded-[3px] bg-platinum font-sans text-[10px] font-bold text-obsidian" aria-hidden>in</span> LinkedIn <ExternalLink size={12} aria-hidden />
                </LinkOrHint>
                <LinkOrHint href={profile.github} hint="GitHub URL" className="glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm text-platinum">
                  <BrandIcon icon="github" name="GitHub" size={14} mono /> GitHub <ExternalLink size={12} aria-hidden />
                </LinkOrHint>
                <a href={profile.resume} download className="inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-sm text-obsidian transition hover:bg-[#A3A3A3]">
                  <Download size={14} aria-hidden /> Download Resume
                </a>
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.1} y={40}>
            <form onSubmit={submit} noValidate className="glass relative space-y-5 rounded-[28px] p-6 sm:p-8" aria-label="Contact form">
              <div className="grid gap-5 sm:grid-cols-2">
                {field("name", "Name", <input {...aria("name")} value={f.name} onChange={set("name")} onBlur={blur("name")} autoComplete="name" placeholder="Your name" />)}
                {field("email", "Email", <input {...aria("email")} type="email" value={f.email} onChange={set("email")} onBlur={blur("email")} autoComplete="email" placeholder="you@company.com" />)}
              </div>
              {field("subject", "Subject", <input {...aria("subject")} value={f.subject} onChange={set("subject")} onBlur={blur("subject")} placeholder="What's this about?" />)}
              {field("message", "Message", <textarea {...aria("message")} rows={5} value={f.message} onChange={set("message")} onBlur={blur("message")} placeholder="Tell me about the project or role…" data-lenis-prevent />)}
              {/* honeypot: hidden from people, filled by bots */}
              <input type="text" name="company" value={f.company} onChange={set("company")} tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />

              <button
                type="submit"
                disabled={status === "sending"}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#FFFFFF] to-accent px-6 py-3.5 text-sm font-medium text-obsidian shadow-[0_10px_30px_-10px_rgba(245,245,245,0.7)] transition hover:brightness-110 disabled:opacity-60"
              >
                {status === "sending" ? (
                  <>
                    <LoaderCircle size={16} className="animate-spin" aria-hidden /> Sending…
                  </>
                ) : (
                  <>
                    Send message <Send size={15} aria-hidden />
                  </>
                )}
              </button>

              <div aria-live="polite" className="min-h-[1rem]">
                {status === "success" && (
                  <p className="flex items-start gap-2 rounded-xl border border-emerald-400/30 bg-emerald-400/10 p-3 text-sm text-emerald-200">
                    <CircleCheck size={16} className="mt-0.5 shrink-0" aria-hidden /> Thanks! Your message was delivered. I&apos;ll get back to you soon.
                  </p>
                )}
                {status === "error" && (
                  <p className="flex items-start gap-2 rounded-xl border border-rose-400/30 bg-rose-400/10 p-3 text-sm text-rose-200">
                    <AlertTriangle size={16} className="mt-0.5 shrink-0" aria-hidden /> {serverMsg} You can also email{" "}
                    <a className="underline" href={mailto}>{profile.email}</a>.
                  </p>
                )}
                {status === "unconfigured" && (
                  <p className="flex items-start gap-2 rounded-xl border border-zinc-300/30 bg-zinc-300/10 p-3 text-sm text-zinc-100">
                    <AlertTriangle size={16} className="mt-0.5 shrink-0" aria-hidden />
                    <span>
                      The contact form isn&apos;t connected to a mail service yet, so your message was not sent.{" "}
                      <a className="underline" href={mailto}>Open it in your email app instead</a>.
                    </span>
                  </p>
                )}
              </div>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
