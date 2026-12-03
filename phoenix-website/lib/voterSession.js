import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

// Our own signed, httpOnly session cookie, issued AFTER Google verifies the
// person. The browser can't read or forge it.

export const SESSION_COOKIE = "phoenix_voter_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

function secret() {
  const s = process.env.VOTE_SESSION_SECRET || process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_PASSWORD;
  if (!s) throw new Error("Set VOTE_SESSION_SECRET (or ADMIN_PASSWORD) to sign voter sessions.");
  return `voter-session:${s}`;
}

const sign = (data) => createHmac("sha256", secret()).update(data).digest("base64url");

// Stable per-person ID. Prefixed so it can never collide with old anonymous IDs.
export const voterIdFromGoogleSub = (sub) => `g_${sub}`;

export function createSessionToken({ voterId, name }) {
  const body = Buffer.from(
    JSON.stringify({ v: voterId, n: name, e: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE })
  ).toString("base64url");
  return `${body}.${sign(body)}`;
}

export function readSessionToken(token) {
  if (!token) return null;
  const [body, sig] = String(token).split(".");
  if (!body || !sig) return null;
  const expected = sign(body);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(body, "base64url").toString());
    if (!data.v || data.e < Math.floor(Date.now() / 1000)) return null;
    return { voterId: data.v, name: data.n || "Voter" };
  } catch {
    return null;
  }
}

// For server components (pages).
export function getVoterSession() {
  return readSessionToken(cookies().get(SESSION_COOKIE)?.value);
}

export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  maxAge: SESSION_MAX_AGE,
  path: "/",
};
