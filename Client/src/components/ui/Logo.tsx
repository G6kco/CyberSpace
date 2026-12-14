// The CyberSpace mark: a "C" around the accent dot.
export function LogoMark({ size = 28, label }: { size?: number; label?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className="shrink-0" role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <rect x="1" y="1" width="30" height="30" rx="7" fill="#FFFFFF" stroke="#1A1A1A" strokeWidth="2" />
      <path d="M21.66 10.34A8 8 0 1 0 21.66 21.66" fill="none" stroke="#1A1A1A" strokeWidth="3" strokeLinecap="round" />
      <circle cx="16" cy="16" r="2.6" className="fill-accent" />
    </svg>
  )
}

export function Logo({ size = 28, className = '' }: { size?: number; className?: string }) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <LogoMark size={size} />
      <span className="text-[17px] font-semibold tracking-[-0.01em] text-strong">CyberSpace</span>
    </div>
  )
}
