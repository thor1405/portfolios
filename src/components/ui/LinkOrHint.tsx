import type { ReactNode } from "react";
import { isDev } from "@/lib/utils";

/**
 * Renders a link only when a real URL is configured. In development a dashed
 * hint reminds you to add it; in production nothing is rendered.
 */
export function LinkOrHint({ href, children, hint, className }: { href: string | null; children: ReactNode; hint: string; className?: string }) {
  if (href)
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className} data-cursor="hover">
        {children}
      </a>
    );
  if (!isDev) return null;
  return (
    <span title={`Placeholder: ${hint}`} className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-zinc-300/40 px-3 py-1.5 font-mono text-[11px] text-zinc-200/80">
      + {hint}
    </span>
  );
}
