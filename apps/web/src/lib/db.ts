import "server-only";
import { createPublicClient, type Db } from "@table-for-one/core";

let client: Db | undefined;

/** Server-side client with the publishable key: public reads only, enforced by RLS. */
export function publicDb(): Db {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Supabase env vars are not set");
  client ??= createPublicClient(url, key);
  return client;
}
