import { tagLabel, type SoloTag } from "@table-for-one/core";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Wordmark } from "@/components/Wordmark";
import { currentAdmin } from "@/lib/auth";
import { serviceDb } from "@/lib/db";
import { setTipStatus, signOut } from "./actions";

export const metadata: Metadata = {
  title: "Review tips",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 pt-4 pb-20">
      <Wordmark />
      <Suspense fallback={<p className="mt-16 text-muted">Loading tips…</p>}>
        <Queue />
      </Suspense>
    </main>
  );
}

type TipRow = {
  id: string;
  body: string;
  status: string;
  tags: SoloTag[];
  detected_tags: SoloTag[];
  created_at: string;
  venue_id: string;
  venues: { name: string; suburb: string | null } | null;
};

const TIP_FIELDS =
  "id, body, status, tags, detected_tags, created_at, venue_id, venues(name, suburb)";

async function Queue() {
  const admin = await currentAdmin();
  if (!admin) redirect("/admin/login");

  const db = serviceDb();
  const [pending, reviewed] = await Promise.all([
    db
      .from("tips")
      .select(TIP_FIELDS)
      .eq("status", "pending")
      .order("created_at"),
    db
      .from("tips")
      .select(TIP_FIELDS)
      .neq("status", "pending")
      .order("reviewed_at", { ascending: false, nullsFirst: false })
      .limit(15),
  ]);
  const waiting = (pending.data ?? []) as unknown as TipRow[];
  const done = (reviewed.data ?? []) as unknown as TipRow[];

  return (
    <>
      <div className="mt-12 flex flex-wrap items-baseline justify-between gap-4">
        <h1 className="text-3xl font-medium tracking-[-0.03em]">
          {waiting.length === 0
            ? "No tips waiting"
            : waiting.length === 1
              ? "1 tip waiting"
              : `${waiting.length} tips waiting`}
        </h1>
        <form action={signOut} className="text-sm text-muted">
          {admin} ·{" "}
          <button
            type="submit"
            className="underline decoration-line underline-offset-4 hover:text-ink"
          >
            Sign out
          </button>
        </form>
      </div>
      <p className="mt-2 text-muted">
        Published tips show on the venue straight away and count towards its
        rating.
      </p>

      {waiting.length > 0 && (
        <ul className="mt-8 space-y-3">
          {waiting.map((t) => (
            <Tip key={t.id} tip={t} />
          ))}
        </ul>
      )}

      {done.length > 0 && (
        <section className="mt-14 border-t border-line pt-4">
          <h2 className="label text-muted">Recently reviewed</h2>
          <ul className="mt-4 space-y-3">
            {done.map((t) => (
              <Tip key={t.id} tip={t} />
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function Tip({ tip }: { tip: TipRow }) {
  const ticked: SoloTag[] = tip.tags.filter((t) => t !== "solo-mentioned");
  const found = tip.detected_tags.filter((t) => !ticked.includes(t));
  const actions =
    tip.status === "pending"
      ? [
          ["published", "Publish", "bg-ink text-page"],
          ["hidden", "Hide", "border border-line"],
        ]
      : [["pending", "Undo", "border border-line"]];

  return (
    <li
      className={`rounded-soft px-4 py-4 ${tip.status === "pending" ? "bg-tile" : "border border-line"}`}
    >
      <p className="label text-muted">
        <Link
          href={`/venue/${tip.venue_id}`}
          className="underline decoration-line underline-offset-4 hover:text-ink"
        >
          {tip.venues?.name ?? "Unknown place"}
          {tip.venues?.suburb ? `, ${tip.venues.suburb}` : ""}
        </Link>
        {" · "}
        {new Date(tip.created_at).toLocaleString("en-AU", {
          day: "numeric",
          month: "short",
          hour: "numeric",
          minute: "2-digit",
        })}
        {tip.status !== "pending" &&
          ` · ${tip.status === "published" ? "Published" : "Hidden"}`}
      </p>
      <p className="mt-2 text-[1.05rem] leading-relaxed whitespace-pre-line">
        {tip.body}
      </p>
      {(ticked.length > 0 || found.length > 0) && (
        <p className="mt-2 text-sm text-muted">
          {ticked.length > 0 && (
            <>Ticked: {ticked.map(tagLabel).join(", ")}. </>
          )}
          {found.length > 0 && (
            <>Found in text: {found.map(tagLabel).join(", ")}.</>
          )}
        </p>
      )}
      <form action={setTipStatus} className="mt-3 flex gap-2">
        <input type="hidden" name="id" value={tip.id} />
        {actions.map(([status, label, style]) => (
          <button
            key={status}
            type="submit"
            name="status"
            value={status}
            className={`rounded-soft px-3 py-1.5 text-sm transition-opacity duration-[350ms] hover:opacity-80 ${style}`}
          >
            {label}
          </button>
        ))}
      </form>
    </li>
  );
}
