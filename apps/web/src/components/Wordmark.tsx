import Link from "next/link";

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/"
      className={`text-lg font-semibold tracking-[-0.02em] ${className}`}
    >
      Table for <span className="text-rose-ink">One</span>
    </Link>
  );
}

/** A quiet text link: muted until hovered or focused (muted still meets AA, unlike 50% opacity). */
export const quietLink =
  "text-muted transition-colors duration-[350ms] hover:text-ink focus-visible:text-ink";
