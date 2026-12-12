import "server-only";
import { getVenue } from "@table-for-one/core";
import { cacheLife, cacheTag } from "next/cache";
import { publicDb } from "./db";

/** A venue page's data, cached for an hour. #6 invalidates `venue-<id>` when a tip is published. */
export async function getVenueCached(id: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(`venue-${id}`);
  return getVenue(publicDb(), id);
}
