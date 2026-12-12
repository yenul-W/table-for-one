"use server";

import { revalidatePath, updateTag } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { authClient, currentAdmin, isAdminEmail } from "@/lib/auth";
import { serviceDb } from "@/lib/db";

export type LinkState = { status: "idle" | "sent" | "error"; message?: string };

// Same reply whether or not the email is allowed, so the form can't be used to
// discover who the admin is.
const SENT =
  "If that email can sign in, a link is on its way. It works once and expires in an hour.";

export async function sendSignInLink(
  _prev: LinkState,
  form: FormData,
): Promise<LinkState> {
  const email = String(form.get("email") ?? "")
    .trim()
    .toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return {
      status: "error",
      message: "That doesn't look like an email address.",
    };
  if (!isAdminEmail(email)) return { status: "sent", message: SENT };

  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "https";
  const { error } = await (
    await authClient()
  ).auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${proto}://${host}/admin/auth/confirm`,
      shouldCreateUser: true,
    },
  });
  if (error) {
    console.error("Sign-in link failed", error.message);
    return {
      status: "error",
      message: "Couldn't send the link. Try again in a minute.",
    };
  }
  return { status: "sent", message: SENT };
}

const STATUSES = new Set(["published", "hidden", "pending"]);

/** Publish, hide or un-review a tip. Checks admin rights itself: actions are public POST endpoints. */
export async function setTipStatus(form: FormData) {
  if (!(await currentAdmin())) redirect("/admin/login");

  const id = String(form.get("id") ?? "");
  const status = String(form.get("status") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id) || !STATUSES.has(status)) return;

  const { data, error } = await serviceDb()
    .from("tips")
    .update({
      status,
      reviewed_at: status === "pending" ? null : new Date().toISOString(),
    })
    .eq("id", id)
    .select("venue_id")
    .single();
  if (error) {
    console.error("Updating tip failed", error.message);
    return;
  }
  // The database trigger has already updated the signal; show it on the venue page now.
  updateTag(`venue-${data.venue_id}`);
  revalidatePath("/admin");
}

export async function signOut() {
  await (await authClient()).auth.signOut();
  redirect("/admin/login");
}
