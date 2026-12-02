import type { ReactNode } from "react";
import { Lock } from "lucide-react";
import { cn } from "@/lib/utils";

/** Realistic browser chrome for project previews. */
export function BrowserFrame({ url, children, className, badge }: { url: string; children: ReactNode; className?: string; badge?: ReactNode }) {
  return (
    <div className={cn("overflow-hidden rounded-2xl border border-titanium/15 bg-[#0A0A0A] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.8)]", className)}>
      <div className="flex items-center gap-3 border-b border-white/5 bg-white/[0.02] px-4 py-2.5">
        <div className="flex gap-1.5" aria-hidden>
          <span className="h-2.5 w-2.5 rounded-full bg-[#4A4A4A]/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#6A6A6A]/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#8A8A8A]/80" />
        </div>
        <div className="flex flex-1 items-center gap-1.5 truncate rounded-md bg-white/[0.04] px-3 py-1 font-mono text-[10px] text-slate">
          <Lock size={10} aria-hidden /> {url}
        </div>
        {badge}
      </div>
      <div className="relative">{children}</div>
    </div>
  );
}

export function DemoBadge({ children = "Demo · sample data" }: { children?: ReactNode }) {
  return <span className="demo-badge">{children}</span>;
}
