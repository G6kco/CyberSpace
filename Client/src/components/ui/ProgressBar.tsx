export function ProgressBar({ value, label }: { value: number; label?: string }) {
  const safe = Math.max(0, Math.min(100, value))
  return <div>
    {label && <div className="mb-1.5 flex justify-between text-sm"><span className="text-secondary">{label}</span><span className="font-semibold text-strong tabular-nums">{safe}%</span></div>}
    <div className="h-1.5 overflow-hidden rounded-full bg-track" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={safe} aria-label={label ?? 'Progress'}>
      <div className={`h-full rounded-full transition-all ${safe === 100 ? 'bg-success' : 'bg-primary'}`} style={{ width: `${safe}%` }} />
    </div>
  </div>
}

// One segment per lesson: done lessons in ink, the next lesson in the accent.
export function SegmentedProgress({ steps, label }: { steps: boolean[]; label: string }) {
  const done = steps.filter(Boolean).length
  const complete = done === steps.length
  const next = steps.findIndex((step) => !step)
  return (
    <div
      className="grid gap-1"
      style={{ gridTemplateColumns: complete ? '1fr' : `repeat(${steps.length}, minmax(0, 1fr))` }}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={steps.length}
      aria-valuenow={done}
      aria-label={label}
    >
      {complete
        ? <span className="h-1.5 rounded-full bg-success" />
        : steps.map((step, index) => <span key={index} className={`h-1.5 rounded-full ${step ? 'bg-primary' : index === next && done > 0 ? 'bg-accent' : 'bg-track'}`} />)}
    </div>
  )
}

export function ProgressRing({ value, size = 112 }: { value: number; size?: number }) {
  const safe = Math.max(0, Math.min(100, value))
  const radius = size / 2 - 8
  const circumference = 2 * Math.PI * radius
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`${safe} percent complete`}>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" className="stroke-track" strokeWidth="8" />
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" className="stroke-accent" strokeWidth="8" strokeLinecap="round" strokeDasharray={`${(circumference * safe) / 100} ${circumference}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-2xl font-semibold tabular-nums">{safe}%</span>
    </div>
  )
}
