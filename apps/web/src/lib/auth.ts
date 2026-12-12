import "server-only";
import { createServerClient } from "@supabase/ssr";
import type { Database } from "@table-for-one/core";
import { cookies } from "next/headers";

/** Emails allowed into /admin, from ADMIN_EMAILS (comma-separated). */
export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const allowed = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return allowed.includes(email.trim().toLowerCase());
}

/** Supabase client bound to the request's auth cookies (publishable key; RLS applies). */
export async function authClient() {
  const store = await cookies();
  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => store.getAll(),
        setAll: (list) => {
          try {
            for (const { name, value, options } of list)
              store.set(name, value, options);
          } catch {
            // Server Components can't set cookies; proxy.ts refreshes the session instead.
          }
        },
      },
    },
  );
}

/**
 * The signed-in admin's email, or null. Checks the session with Supabase (getUser),
 * not just the cookie, so a forged or expired cookie doesn't pass.
 */
export async function currentAdmin(): Promise<string | null> {
  const { data } = await (await authClient()).auth.getUser();
  const email = data.user?.email ?? null;
  return isAdminEmail(email) ? email : null;
}
