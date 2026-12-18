// Eigenes Zeichen für „Learn Some": ein Summenzeichen, dessen oberer Strich zur Lernkurve wird, plus ein Funke.
export function LogoMark({ size = 36, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <rect x="4" y="4" width="40" height="40" rx="11" />
      <path d="M31 14H17l8 10-8 10h14" />
      <circle cx="35.500" cy="12.500" r="1.900" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function Brand({ size = 32, className = '' }: { size?: number; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark size={size} />
      <span style={{ fontFamily: 'var(--f-head)', fontSize: size * 0.72, letterSpacing: '-0.02em', fontWeight: 500 }}>
        Learn Some
      </span>
    </span>
  );
}
