// The CycleWise mark: an open ring for the cycle, a dot marking where you are
// in it, and a leaf for food and lifestyle. app/icon.svg is the same drawing
// on a cream tile, so keep the two in step.
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path
        d="M16 4 A12 12 0 1 1 5.61 10"
        fill="none"
        stroke="#7c3a6b"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="10" cy="5.61" r="2" fill="#d9849b" />
      <g transform="rotate(40 16 16)">
        <path d="M16 9 C21 12 21 18.5 16 21.5 C11 18.5 11 12 16 9 Z" fill="#d9849b" />
        <path
          d="M16 12 V24"
          stroke="#7c3a6b"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

// Mark plus wordmark. The text is real text, so a link wrapping this gets
// "CycleWise" as its accessible name.
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <LogoMark className="size-7 shrink-0" />
      <span className="font-display text-lg font-semibold tracking-tight text-plum sm:text-xl">
        CycleWise
      </span>
    </span>
  );
}
