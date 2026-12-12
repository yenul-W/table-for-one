import Link from "next/link";
import { LogoMark } from "./LogoMark";

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/"
      className={`inline-flex items-center gap-2 text-lg font-semibold tracking-[-0.02em] ${className}`}
    >
      <LogoMark size={26} />
      <span>
        Table for <span className="text-rose-ink">One</span>
      </span>
    </Link>
  );
}

/** A quiet text link: muted until hovered or focused (muted still meets AA, unlike 50% opacity). */
export const quietLink =
  "text-muted transition-colors duration-[350ms] hover:text-ink focus-visible:text-ink";
