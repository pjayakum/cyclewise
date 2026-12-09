const iconProps = {
  viewBox: "0 0 16 16",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
  className: "size-4 shrink-0",
} as const;

export function ArrowRightIcon() {
  return (
    <svg {...iconProps}>
      <path d="M3 8h10M9 4l4 4-4 4" />
    </svg>
  );
}

export function ArrowLeftIcon() {
  return (
    <svg {...iconProps}>
      <path d="M13 8H3M7 4L3 8l4 4" />
    </svg>
  );
}
