import {
  amenityLabel,
  chainFor,
  venueWebsite,
  formatOpeningHours,
  tagLabel,
  type SoloTag,
  type VenueDetail,
} from "@table-for-one/core";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { ChainMark } from "@/components/ChainMark";
import { Stools } from "@/components/Stools";
import { TipForm } from "@/components/TipForm";
import { quietLink, Wordmark } from "@/components/Wordmark";
import { getVenueCached } from "@/lib/venue";

export async function generateMetadata({
  params,
}: PageProps<"/venue/[id]">): Promise<Metadata> {
  const { id } = await params;
  const detail = await getVenueCached(id);
  if (!detail) return { title: "Place not found" };
  const { venue } = detail;
  return {
    title: venue.suburb ? `${venue.name}, ${venue.suburb}` : venue.name,
    description: `Is ${venue.name} easy to eat at on your own? Notes for this ${amenityLabel(venue.amenity).toLowerCase()} in ${venue.suburb ?? "Sydney"}.`,
  };
}

export default function VenuePage({ params }: PageProps<"/venue/[id]">) {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 pt-4 pb-20">
      <nav className="flex items-center justify-between">
        <Wordmark />
        <Link href="/" className={`text-sm ${quietLink}`}>
          ← Back to map
        </Link>
      </nav>
      <Suspense fallback={<VenueSkeleton />}>
        <Venue params={params} />
      </Suspense>
    </main>
  );
}

const textLink =
  "underline decoration-line underline-offset-4 transition-colors duration-[350ms] hover:decoration-rose";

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
  const hours = formatOpeningHours(venue.opening_hours ?? "");
  const chain = chainFor(venue.brand_wikidata);
  const site = venueWebsite(venue);

  return (
    <article className="mt-8">
      <header className="rounded-soft bg-tile px-5 pt-5 pb-6 sm:px-7 sm:pt-6 sm:pb-8">
        <p className="label text-muted">
          {amenityLabel(venue.amenity)}
          {venue.suburb ? ` in ${venue.suburb}` : ""}
        </p>
        <div className="mt-3 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-[clamp(2.25rem,7vw,3.5rem)] leading-[0.98] font-medium tracking-[-0.04em]">
              {venue.name}
            </h1>
            {chain && (
              <p className="mt-2 text-[1.05rem] text-ink">{chain.tagline}</p>
            )}
          </div>
          {chain && <ChainMark chain={chain} size={64} />}
        </div>
        <p className="mt-3 text-muted">
          {[venue.address, venue.suburb].filter(Boolean).join(", ") || "Sydney"}
          {venue.cuisine.length > 0 && (
            <span className="capitalize">
              {" · "}
              {venue.cuisine.join(", ").replaceAll("_", " ")}
            </span>
          )}
        </p>
      </header>

      <Section
        title="Eating alone here"
        aside={<Stools score={soloScore} size={18} />}
      >
        {tagEntries.length > 0 ? (
          <ul className="space-y-2">
            {tagEntries.map(([tag, n]) => (
              <li
                key={tag}
                className="flex items-baseline justify-between gap-4"
              >
                <span className="rounded-soft bg-sage-tint px-2 py-0.5 text-sage-ink">
                  {tagLabel(tag)}
                </span>
                <span className="text-sm text-muted">
                  {n === 1
                    ? "1 person mentioned this"
                    : `${n} people mentioned this`}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="max-w-prose text-muted">
            No one has shared a tip yet. If you&apos;ve eaten here alone, you
            could be the first.
          </p>
        )}
      </Section>

      <Section title="Ate here alone?">
        <p className="mb-5 max-w-prose text-muted">
          Leave a short tip for the next person. It goes up once it&apos;s been
          checked.
        </p>
        <TipForm venueId={venue.id} />
      </Section>

      <Section title="Details">
        <dl className="grid grid-cols-[6.5rem_1fr] gap-x-4 gap-y-2.5">
          <dt className="text-muted">Hours</dt>
          <dd className="tabular-nums">
            {hours.length ? (
              <ul className="space-y-0.5">
                {hours.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
            ) : (
              "Not listed"
            )}
          </dd>
          <dt className="text-muted">Website</dt>
          <dd className="truncate">
            {site ? (
              <>
                <a
                  href={site.url}
                  rel="noopener nofollow"
                  target="_blank"
                  className={textLink}
                >
                  {site.label}
                </a>
                {site.chainName && (
                  <span className="text-muted">
                    {" "}
                    · Main {site.chainName} site
                  </span>
                )}
              </>
            ) : (
              "Not listed"
            )}
          </dd>
          <dt className="text-muted">Directions</dt>
          <dd>
            <a
              href={mapsUrl}
              rel="noopener"
              target="_blank"
              className={textLink}
            >
              Open in Maps
            </a>
          </dd>
        </dl>
      </Section>

      {tips.length > 0 && <Tips tips={tips} />}
      {signals.some((s) => s.source === "reddit") && (
        <Sources signals={signals} />
      )}

      <footer className="mt-10 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4 text-sm text-muted">
        <span>
          Details from OpenStreetMap.
          {chain &&
            ` Logos belong to their owners. Table for One isn't affiliated with ${chain.name}.`}
        </span>
        <a
          href={`https://www.openstreetmap.org/${venue.osm_type}/${venue.osm_id}`}
          rel="noopener"
          target="_blank"
          className={textLink}
        >
          Something wrong? Fix it on OpenStreetMap
        </a>
      </footer>
    </article>
  );
}

function Section({
  title,
  aside,
  children,
}: {
  title: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="mt-10 border-t border-line pt-4">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="label text-muted">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

function Tips({ tips }: { tips: VenueDetail["tips"] }) {
  return (
    <Section title="From people who ate here alone">
      <ul className="space-y-5">
        {tips.map((t) => (
          <li key={t.id}>
            <p className="text-[1.1rem] leading-relaxed">“{t.body}”</p>
            <p className="mt-1 text-sm text-muted">
              {new Date(t.created_at).toLocaleDateString("en-AU", {
                month: "long",
                year: "numeric",
              })}
              {t.tags.length > 0 && ` · ${t.tags.map(tagLabel).join(", ")}`}
            </p>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Sources({ signals }: { signals: VenueDetail["signals"] }) {
  return (
    <Section title="Mentioned on">
      <ul className="space-y-1">
        {signals
          .filter((s) => s.source === "reddit")
          .map((s) => (
            <li key={s.source_ref}>
              <a
                href={s.source_ref}
                rel="noopener nofollow"
                target="_blank"
                className={textLink}
              >
                Reddit thread
              </a>{" "}
              <span className="text-sm text-muted">
                {new Date(s.observed_at).toLocaleDateString("en-AU", {
                  month: "long",
                  year: "numeric",
                })}
              </span>
            </li>
          ))}
      </ul>
    </Section>
  );
}

function VenueSkeleton() {
  return (
    <div className="mt-8" aria-busy aria-label="Loading place">
      <div className="h-44 rounded-soft bg-tile" />
      <div className="mt-10 h-px bg-line" />
      <div className="mt-6 h-4 w-2/3 rounded-soft bg-tile" />
      <div className="mt-3 h-4 w-1/2 rounded-soft bg-tile" />
    </div>
  );
}
