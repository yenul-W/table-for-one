import {
  amenityLabel,
  tagLabel,
  type SoloTag,
  type VenueDetail,
} from "@table-for-one/core";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Stools } from "@/components/Stools";
import { Wordmark } from "@/components/Wordmark";
import { getVenueCached } from "@/lib/venue";

export async function generateMetadata({
  params,
}: PageProps<"/venue/[id]">): Promise<Metadata> {
  const { id } = await params;
  const detail = await getVenueCached(id);
  if (!detail) return { title: "Venue not found" };
  const { venue } = detail;
  return {
    title: venue.suburb ? `${venue.name}, ${venue.suburb}` : venue.name,
    description: `Is ${venue.name} good for eating alone? Solo-dining notes for this ${amenityLabel(venue.amenity).toLowerCase()} in ${venue.suburb ?? "Sydney"}.`,
  };
}

export default function VenuePage({ params }: PageProps<"/venue/[id]">) {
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
      <Suspense fallback={<DocketSkeleton />}>
        <Venue params={params} />
      </Suspense>
    </main>
  );
}

async function Venue({
  params,
}: {
  params: PageProps<"/venue/[id]">["params"];
}) {
  const { id } = await params;
  const detail = await getVenueCached(id);
  if (!detail) notFound();
  const { venue, soloScore, tagCounts, signals, tips } = detail;
  const tagEntries = Object.entries(tagCounts).sort((a, b) => b[1] - a[1]) as [
    SoloTag,
    number,
  ][];
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${venue.lat},${venue.lng}`;

  return (
    <article className="docket rise mt-8 px-5 pt-6 pb-5 sm:px-8 sm:pt-8">
      <p className="font-mono text-[10px] tracking-[0.18em] text-ink-faint uppercase">
        Table 1 · Covers 1 · {amenityLabel(venue.amenity)}
      </p>
      <h1 className="mt-2 font-display text-4xl leading-[1.05] sm:text-5xl">
        {venue.name}
      </h1>
      <p className="mt-2 text-ink-soft">
        {[venue.address, venue.suburb].filter(Boolean).join(", ") || "Sydney"}
      </p>
      {venue.cuisine.length > 0 && (
        <p className="mt-1 text-sm text-ink-soft capitalize">
          {venue.cuisine.join(" · ").replaceAll("_", " ")}
        </p>
      )}

      <section className="rule-dashed mt-6 pt-5" aria-labelledby="solo">
        <div className="flex items-center justify-between gap-4">
          <h2
            id="solo"
            className="font-mono text-xs tracking-[0.14em] uppercase"
          >
            For one
          </h2>
          <Stools score={soloScore} size={20} />
        </div>
        {tagEntries.length > 0 ? (
          <ul className="mt-4 space-y-1.5">
            {tagEntries.map(([tag, n]) => (
              <li
                key={tag}
                className="flex items-baseline justify-between gap-4"
              >
                <span>{tagLabel(tag)}</span>
                <span className="font-mono text-xs text-ink-faint">
                  {n} {n === 1 ? "mention" : "mentions"}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-ink-soft">
            No solo reports yet. Once tips open, diners can say whether
            there&apos;s a counter, bar seats or a no-fuss walk-in.
          </p>
        )}
      </section>

      <section className="rule-dashed mt-6 pt-5" aria-labelledby="details">
        <h2
          id="details"
          className="font-mono text-xs tracking-[0.14em] uppercase"
        >
          Details
        </h2>
        <dl className="mt-3 grid grid-cols-[6rem_1fr] gap-x-4 gap-y-2 text-sm">
          <dt className="text-ink-faint">Hours</dt>
          <dd className="font-mono text-xs leading-5">
            {venue.opening_hours ?? "Not listed"}
          </dd>
          <dt className="text-ink-faint">Website</dt>
          <dd className="truncate">
            {venue.website ? (
              <a
                href={venue.website}
                rel="noopener nofollow"
                target="_blank"
                className="underline decoration-rule underline-offset-4 hover:decoration-tomato"
              >
                {venue.website
                  .replace(/^https?:\/\/(www\.)?/, "")
                  .replace(/\/$/, "")}
              </a>
            ) : (
              "Not listed"
            )}
          </dd>
          <dt className="text-ink-faint">Directions</dt>
          <dd>
            <a
              href={mapsUrl}
              rel="noopener"
              target="_blank"
              className="underline decoration-rule underline-offset-4 hover:decoration-tomato"
            >
              Open in maps
            </a>
          </dd>
        </dl>
      </section>

      {tips.length > 0 && <Tips tips={tips} />}
      {signals.some((s) => s.source === "reddit") && (
        <Sources signals={signals} />
      )}

      <footer className="rule-dashed mt-8 flex flex-wrap items-center justify-between gap-2 pt-4 font-mono text-[10px] text-ink-faint">
        <span>Venue data © OpenStreetMap contributors</span>
        <a
          href={`https://www.openstreetmap.org/${venue.osm_type}/${venue.osm_id}`}
          rel="noopener"
          target="_blank"
          className="underline underline-offset-2 hover:text-tomato"
        >
          Wrong details? Fix them on OpenStreetMap
        </a>
      </footer>
    </article>
  );
}

function Tips({ tips }: { tips: VenueDetail["tips"] }) {
  return (
    <section className="rule-dashed mt-6 pt-5" aria-labelledby="tips">
      <h2 id="tips" className="font-mono text-xs tracking-[0.14em] uppercase">
        Tips from solo diners
      </h2>
      <ul className="mt-3 space-y-4">
        {tips.map((t) => (
          <li key={t.id}>
            <p className="font-display text-lg leading-snug">“{t.body}”</p>
            <p className="mt-1 font-mono text-[10px] text-ink-faint">
              {new Date(t.created_at).toLocaleDateString("en-AU", {
                month: "short",
                year: "numeric",
              })}
              {t.tags.length > 0 && ` · ${t.tags.map(tagLabel).join(", ")}`}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Sources({ signals }: { signals: VenueDetail["signals"] }) {
  return (
    <section className="rule-dashed mt-6 pt-5" aria-labelledby="sources">
      <h2
        id="sources"
        className="font-mono text-xs tracking-[0.14em] uppercase"
      >
        Where we heard it
      </h2>
      <ul className="mt-3 space-y-1 text-sm">
        {signals
          .filter((s) => s.source === "reddit")
          .map((s) => (
            <li key={s.source_ref}>
              <a
                href={s.source_ref}
                rel="noopener nofollow"
                target="_blank"
                className="underline decoration-rule underline-offset-4 hover:decoration-tomato"
              >
                Reddit thread
              </a>{" "}
              <span className="font-mono text-[10px] text-ink-faint">
                {new Date(s.observed_at).toLocaleDateString("en-AU", {
                  month: "short",
                  year: "numeric",
                })}
              </span>
            </li>
          ))}
      </ul>
    </section>
  );
}

function DocketSkeleton() {
  return (
    <div
      className="docket mt-8 animate-pulse px-5 pt-6 pb-5 sm:px-8 sm:pt-8"
      aria-busy
    >
      <div className="h-3 w-40 bg-paper-sunk" />
      <div className="mt-4 h-10 w-3/4 bg-paper-sunk" />
      <div className="mt-3 h-4 w-1/2 bg-paper-sunk" />
      <div className="rule-dashed mt-8 h-24 pt-5" />
    </div>
  );
}
