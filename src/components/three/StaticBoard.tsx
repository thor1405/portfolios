/** Static SVG motherboard illustration — used when WebGL is unavailable. */
export function StaticBoard({ className }: { className?: string }) {
  const traces = Array.from({ length: 28 }, (_, i) => {
    const side = i % 4;
    const t = 180 + (i >> 2) * 22;
    const paths = [
      `M ${t} 250 V 200 L ${t + 30} 170 V 40`,
      `M ${t} 350 V 400 L ${t - 30} 430 V 560`,
      `M 250 ${t + 20} H 180 L 150 ${t - 10} H 20`,
      `M 550 ${t + 20} H 640 L 670 ${t + 50} H 780`,
    ];
    return paths[side];
  });
  return (
    <svg viewBox="0 0 800 600" className={className} aria-hidden preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="sb-ihs" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#EAEAEA" />
          <stop offset="1" stopColor="#969696" />
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill="#0F0F0F" />
      {traces.map((d, i) => (
        <path key={i} d={d} stroke={i % 3 ? "#262626" : "#D4D4D4"} strokeOpacity={i % 3 ? 1 : 0.55} strokeWidth="2" fill="none" />
      ))}
      <rect x="250" y="200" width="300" height="200" rx="10" fill="#1C1C1C" stroke="#2E2E2E" strokeWidth="6" />
      <rect x="300" y="225" width="200" height="150" rx="8" fill="url(#sb-ihs)" />
      {[0, 1].map((i) => (
        <rect key={i} x={640 + i * 40} y="120" width="18" height="360" rx="3" fill="#1A1A1A" stroke="#F5F5F5" strokeOpacity=".5" />
      ))}
      {[0, 1, 2, 3, 4].map((i) => (
        <circle key={i} cx="140" cy={190 + i * 55} r="16" fill="#262626" stroke="#B5B5B5" strokeWidth="2" />
      ))}
    </svg>
  );
}
