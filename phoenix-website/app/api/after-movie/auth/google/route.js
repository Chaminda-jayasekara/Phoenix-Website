import { NextResponse } from "next/server";
import { verifyGoogleCredential } from "@/lib/googleAuth";
import { createSessionToken, voterIdFromGoogleSub, SESSION_COOKIE, sessionCookieOptions } from "@/lib/voterSession";

export const dynamic = "force-dynamic";

// POST { credential }  — the ID token from Google One Tap / the Google button.
export async function POST(request) {
  let credential;
  try {
    ({ credential } = await request.json());
  } catch {
    return NextResponse.json({ error: "Bad request." }, { status: 400 });
  }

  try {
    const user = await verifyGoogleCredential(credential);
    const token = createSessionToken({ voterId: voterIdFromGoogleSub(user.sub), name: user.name });
    const res = NextResponse.json({ ok: true, name: user.name });
    res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions);
    return res;
  } catch (e) {
    return NextResponse.json({ error: e.message || "Sign-in failed." }, { status: 401 });
  }
}
