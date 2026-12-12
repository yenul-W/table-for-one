import type { Metadata } from "next";
import Link from "next/link";
import { quietLink, Wordmark } from "@/components/Wordmark";

export const metadata: Metadata = {
  title: "About",
  description:
    "Who Table for One is for, how solo ratings work, and where the details come from.",
};

const textLink =
  "underline decoration-line underline-offset-4 transition-colors duration-[350ms] hover:decoration-rose";

export default function AboutPage() {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 pt-4 pb-20">
      <nav className="flex items-center justify-between">
        <Wordmark />
        <Link href="/" className={`text-sm ${quietLink}`}>
          ← Back to map
        </Link>
      </nav>

      <article className="mt-16">
        <h1 className="text-[clamp(2.75rem,9vw,5rem)] leading-[0.95] font-medium tracking-[-0.045em]">
          Eating alone should feel <span className="text-rose-ink">easy.</span>
        </h1>
        <p className="mt-8 max-w-prose text-[1.1rem] leading-relaxed">
          Table for One is for people who like their own company at mealtimes.
          It points you to places with counter seats, bar stools and quick
          tables, where you can sit down, eat well and leave without a fuss.
        </p>

        <section className="mt-14 border-t border-line pt-4">
          <h2 className="label text-muted">How ratings work</h2>
          <p className="mt-4 max-w-prose">
            Each place can earn up to five stools from tips by people who ate
            there alone. Newer tips count for more. Tips are checked before they
            go up. Most places aren&apos;t rated yet, so if you&apos;ve eaten
            somewhere alone, a tip helps the next person.
          </p>
        </section>

        <section className="mt-10 border-t border-line pt-4">
          <h2 className="label text-muted">Where the details come from</h2>
          <p className="mt-4 max-w-prose">
            Names, locations, hours and websites come from{" "}
            <a
              href="https://www.openstreetmap.org/copyright"
              rel="noopener"
              target="_blank"
              className={textLink}
            >
              OpenStreetMap
            </a>
            , © OpenStreetMap contributors, under the Open Database License. If
            something&apos;s wrong, every place links to its OpenStreetMap entry
            so you can fix it for everyone.
          </p>
          <p className="mt-3 max-w-prose">
            Maps are drawn with MapLibre, using tiles from{" "}
            <a
              href="https://openfreemap.org"
              rel="noopener"
              target="_blank"
              className={textLink}
            >
              OpenFreeMap
            </a>
            .
          </p>
        </section>

        <section className="mt-10 border-t border-line pt-4">
          <h2 className="label text-muted">Logos</h2>
          <p className="mt-4 max-w-prose">
            Some well-known chains show their logo so they&apos;re easy to spot.
            The logo files come from{" "}
            <a
              href="https://commons.wikimedia.org/"
              rel="noopener"
              target="_blank"
              className={textLink}
            >
              Wikimedia Commons
            </a>
            , where they&apos;re in the public domain. They&apos;re still
            trademarks of their owners, and Table for One isn&apos;t affiliated
            with any of them.
          </p>
        </section>
      </article>
    </main>
  );
}
