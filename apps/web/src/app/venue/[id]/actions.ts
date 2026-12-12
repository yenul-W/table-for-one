"use server";

import {
  KeywordClassifier,
  tipEvidence,
  validateTip,
} from "@table-for-one/core";
import { headers } from "next/headers";
import { serviceDb } from "@/lib/db";
import { verifyTurnstile } from "@/lib/turnstile";

export type TipState =
  | { status: "idle" }
  | { status: "sent" }
  | {
      status: "error";
      field: "body" | "turnstile" | "venue" | "server";
      error: string;
    };

const classifier = new KeywordClassifier();

/**
 * Saves a tip as pending. Reachable by direct POST, so it checks everything itself:
 * input, Turnstile, and (via the foreign key) that the venue exists. Publishing is a
 * manual step; a database trigger then turns the tip into a signal.
 */
export async function submitTip(
  _prev: TipState,
  form: FormData,
): Promise<TipState> {
  const checked = validateTip({
    venueId: String(form.get("venueId") ?? ""),
    body: String(form.get("body") ?? ""),
    tags: form.getAll("tags").map(String),
  });
  if (!checked.ok)
    return { status: "error", field: checked.field, error: checked.error };

  const forwarded = (await headers()).get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || null;
  if (!(await verifyTurnstile(String(form.get("turnstile") ?? ""), ip)))
    return {
      status: "error",
      field: "turnstile",
      error: "We couldn't confirm you're a person. Please try the check again.",
    };

  const { tip } = checked;
  const evidence = tipEvidence(tip, classifier);
  const { error } = await serviceDb().from("tips").insert({
    venue_id: tip.venueId,
    body: tip.body,
    tags: tip.tags,
    detected_tags: evidence.detectedTags,
    matched_phrases: evidence.matchedPhrases,
    weight: evidence.weight,
  });
  if (error) {
    if (error.code === "23503")
      return {
        status: "error",
        field: "venue",
        error: "That place couldn't be found.",
      };
    console.error("Saving tip failed", error);
    return {
      status: "error",
      field: "server",
      error: "Couldn't send your tip. Please try again in a moment.",
    };
  }
  return { status: "sent" };
}
