import Link from "next/link";

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/"
      className={`group inline-flex items-baseline gap-2 ${className}`}
    >
      <span className="font-display text-2xl leading-none tracking-tight">
        Table for <span className="text-tomato italic">One</span>
      </span>
      <span className="hidden font-mono text-[10px] tracking-[0.18em] text-ink-faint uppercase sm:inline">
        Sydney
      </span>
    </Link>
  );
}
