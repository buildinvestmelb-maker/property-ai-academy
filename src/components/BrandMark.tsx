export function BrandMark({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="butt"
      strokeLinejoin="miter"
      aria-hidden="true"
      className={className}
    >
      <path d="M2.5 8H21.5" />
      <path d="M5.8 19.9L12 8.25L18.2 19.9" />
    </svg>
  );
}
