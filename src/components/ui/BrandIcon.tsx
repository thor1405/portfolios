import { brandIcons } from "@/lib/icons";

/** Renders a Simple Icons logo, or an initials glyph when no official logo is available. */
export function BrandIcon({ icon, name, size = 18, mono = true }: { icon?: string; name: string; size?: number; mono?: boolean }) {
  const si = icon ? brandIcons[icon] : undefined;
  if (!si) {
    const initials = name.replace(/[^A-Za-z0-9 ]/g, "").split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
    return (
      <span
        aria-hidden
        style={{ width: size, height: size, fontSize: size * 0.42 }}
        className="inline-flex items-center justify-center rounded-[4px] border border-titanium/30 font-mono font-semibold text-titanium"
      >
        {initials}
      </span>
    );
  }
  // Brand colours too dark for the theme are lifted to a light tone so they stay visible.
  const n = parseInt(si.hex, 16);
  const lum = (0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255;
  const dark = lum < 0.28;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden fill={mono || dark ? "#EBEBEB" : `#${si.hex}`}>
      <path d={si.path} />
    </svg>
  );
}
