import "server-only";
import {
  createPublicClient,
  type Database,
  type Db,
} from "@table-for-one/core";
import { createClient } from "@supabase/supabase-js";

let client: Db | undefined;
let service: Db | undefined;

/** Server-side client with the publishable key: public reads only, enforced by RLS. */
export function publicDb(): Db {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Supabase env vars are not set");
  client ??= createPublicClient(url, key);
  return client;
}

/**
 * Secret-key client: bypasses RLS. Only for writes the server has already checked
 * (e.g. a tip that passed Turnstile and validation). Never expose to the browser.
 */
export function serviceDb(): Db {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("Supabase secret env vars are not set");
  service ??= createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return service;
}
