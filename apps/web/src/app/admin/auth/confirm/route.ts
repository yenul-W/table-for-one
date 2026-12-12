import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { authClient, isAdminEmail } from "@/lib/auth";

// Where a sign-in link lands. Accepts both Supabase link styles: `code` (PKCE, the
// default for links sent by sendSignInLink) and `token_hash` (email templates that
// link here directly).
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const code = params.get("code");
  const tokenHash = params.get("token_hash");
  const type = params.get("type") as EmailOtpType | null;
  const to = (path: string) =>
    NextResponse.redirect(new URL(path, request.url));

  const supabase = await authClient();
  const { data, error } = code
    ? await supabase.auth.exchangeCodeForSession(code)
    : tokenHash && type
      ? await supabase.auth.verifyOtp({ token_hash: tokenHash, type })
      : { data: { user: null }, error: new Error("No sign-in code") };

  if (error || !isAdminEmail(data.user?.email)) {
    await supabase.auth.signOut();
    return to("/admin/login?error=link");
  }
  return to("/admin");
}
