import Link from "next/link";
import { Wordmark } from "@/components/Wordmark";

export default function NotFound() {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 pt-5 pb-16">
      <Wordmark />
      <div className="docket mt-12 px-6 py-10 text-center">
        <p className="font-mono text-[10px] tracking-[0.18em] text-ink-faint uppercase">
          86&apos;d
        </p>
        <h1 className="mt-2 font-display text-4xl">
          That table&apos;s not on the floor plan.
        </h1>
        <p className="mt-3 text-ink-soft">
          The page or venue you&apos;re after doesn&apos;t exist.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block bg-ink px-4 py-2 font-mono text-xs text-paper"
        >
          Back to the map
        </Link>
      </div>
    </main>
  );
}
