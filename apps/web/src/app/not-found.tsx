import Link from "next/link";
import { Wordmark } from "@/components/Wordmark";

export default function NotFound() {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 pt-4 pb-20">
      <Wordmark />
      <div className="mt-16 rounded-soft bg-tile px-6 py-12 sm:px-10">
        <p className="label text-muted">Not found</p>
        <h1 className="mt-3 text-[clamp(2.25rem,7vw,3.5rem)] leading-[0.98] font-medium tracking-[-0.04em]">
          This table doesn&apos;t exist.
        </h1>
        <p className="mt-4 text-muted">
          The page or place you&apos;re looking for isn&apos;t here.
        </p>
        <Link
          href="/"
          className="mt-8 inline-block rounded-soft bg-ink px-4 py-2 text-sm text-page transition-opacity duration-[350ms] hover:opacity-85"
        >
          Back to the map
        </Link>
      </div>
    </main>
  );
}
