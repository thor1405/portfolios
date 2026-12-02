import { ImagePlus } from "lucide-react";
import { cn } from "@/lib/utils";

/** Clearly marked slot for a real asset that has not been added yet. */
export function Placeholder({ label, path, className }: { label: string; path: string; className?: string }) {
  return (
    <div className={cn("placeholder-box", className)} role="note">
      <ImagePlus size={20} className="text-titanium/70" aria-hidden />
      <span className="text-titanium">{label}</span>
      <span className="break-all text-[10px] text-slate/70">Placeholder — add file at {path}</span>
    </div>
  );
}
