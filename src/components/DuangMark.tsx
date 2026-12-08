export function DuangMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="28" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="32" cy="32" r="5" fill="currentColor" />
      <path
        d="M32 8v10M32 46v10M8 32h10M46 32h10M14.5 14.5l7 7M42.5 42.5l7 7M49.5 14.5l-7 7M21.5 42.5l-7 7"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
