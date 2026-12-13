import Link from "next/link";
export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link aria-label="Synapse home" href="/" className="brand">
      <svg
        aria-hidden="true"
        viewBox="0 0 40 40"
        fill="none"
        stroke="currentColor"
        strokeWidth="5.7"
        strokeLinejoin="round"
      >
        <path d="M3 24V13L20 3l10 6L13 19" />
        <path d="M37 16v11L20 37l-10-6 17-10" />
      </svg>
      {!compact && "SYNAPSE"}
    </Link>
  );
}
