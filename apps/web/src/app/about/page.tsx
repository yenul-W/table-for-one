import type { Metadata } from "next";
import Link from "next/link";
import { Wordmark } from "@/components/Wordmark";

export const metadata: Metadata = {
  title: "About",
  description:
    "Why Table for One exists, where its data comes from, and how solo ratings work.",
};

export default function AboutPage() {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 pt-5 pb-16">
      <nav className="flex items-center justify-between">
        <Wordmark />
        <Link
          href="/"
          className="font-mono text-xs tracking-wider uppercase hover:text-tomato"
        >
          ← Map
        </Link>
      </nav>

      <article className="rise mt-12 space-y-10">
        <header>
          <p className="font-mono text-[10px] tracking-[0.18em] text-ink-faint uppercase">
            About
          </p>
          <h1 className="mt-2 font-display text-5xl leading-[1.02]">
            Eating alone should be the{" "}
            <span className="text-tomato italic">easy</span> part.
          </h1>
          <p className="mt-5 text-lg text-ink-soft">
            Table for One finds places around Sydney where a single diner fits
            right in: a seat at the counter, a stool at the bar, a quick bowl, a
            no-fuss walk-in.
          </p>
        </header>

        <section className="rule-dashed pt-6">
          <h2 className="font-mono text-xs tracking-[0.14em] uppercase">
            How solo ratings work
          </h2>
          <p className="mt-3">
            Each venue gets up to five stools. They come from diners&apos; tips
            about counter or bar seating, communal tables, walk-ins and the
            like. Recent reports count for more than old ones. Tips open soon,
            so for now most places aren&apos;t rated yet.
          </p>
        </section>

        <section className="rule-dashed pt-6">
          <h2 className="font-mono text-xs tracking-[0.14em] uppercase">
            Where the data comes from
          </h2>
          <p className="mt-3">
            Venue names, locations, hours and websites come from{" "}
            <a
              href="https://www.openstreetmap.org/copyright"
              rel="noopener"
              target="_blank"
              className="underline decoration-rule underline-offset-4 hover:decoration-tomato"
            >
              OpenStreetMap
            </a>
            , © OpenStreetMap contributors, available under the Open Database
            License. If a detail is wrong, each venue page links to its
            OpenStreetMap entry so you can fix it for everyone.
          </p>
          <p className="mt-3">
            Map tiles are from{" "}
            <a
              href="https://openfreemap.org"
              rel="noopener"
              target="_blank"
              className="underline decoration-rule underline-offset-4 hover:decoration-tomato"
            >
              OpenFreeMap
            </a>
            , drawn with MapLibre.
          </p>
        </section>
      </article>
    </main>
  );
}
