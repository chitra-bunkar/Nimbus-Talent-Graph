const TONE = {
  emerald: '#10b981',
  sky: '#0ea5e9',
  amber: '#f59e0b',
  rose: '#f43f5e',
  brand: '#4f46e5',
  violet: '#8b5cf6',
  slate: '#64748b',
};

/**
 * Animated circular score gauge.
 */
export function ProgressRing({ value = 0, size = 64, stroke = 6, tone = 'brand', label, sublabel }) {
  const clamped = Math.max(0, Math.min(100, value));
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (clamped / 100) * circ;
  const color = TONE[tone] ?? TONE.brand;

  return (
    <div className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#e2e8f0" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          className="animate-ring"
          style={{ '--ring-circ': circ, transition: 'stroke-dashoffset 700ms ease' }}
        />
      </svg>
      <span className="absolute grid place-items-center text-center leading-none">
        <span className="font-semibold text-ink-900" style={{ fontSize: size * 0.26 }}>
          {label ?? `${Math.round(clamped)}%`}
        </span>
        {sublabel ? <span className="mt-0.5 text-[9px] uppercase tracking-wide text-ink-400">{sublabel}</span> : null}
      </span>
    </div>
  );
}
