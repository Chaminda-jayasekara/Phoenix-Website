import { createPublicKey, verify } from "crypto";

// Verifies a Google Sign-In ID token (the "credential" from One Tap) using
// Google's public keys. No extra npm package needed.

const CERTS_URL = "https://www.googleapis.com/oauth2/v3/certs";
let cache = { keys: null, at: 0 };

async function getGoogleKeys(force = false) {
  if (!force && cache.keys && Date.now() - cache.at < 60 * 60 * 1000) return cache.keys;
  const res = await fetch(CERTS_URL, { cache: "no-store" });
  if (!res.ok) throw new Error("Could not reach Google to verify sign-in.");
  const { keys } = await res.json();
  cache = { keys, at: Date.now() };
  return keys;
}

const decode = (s) => Buffer.from(s, "base64url");

export async function verifyGoogleCredential(credential) {
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  if (!clientId) throw new Error("Google sign-in is not configured.");

  const parts = String(credential || "").split(".");
  if (parts.length !== 3) throw new Error("Invalid sign-in token.");
  const [h, p, s] = parts;

  let header, payload;
  try {
    header = JSON.parse(decode(h).toString());
    payload = JSON.parse(decode(p).toString());
  } catch {
    throw new Error("Invalid sign-in token.");
  }
  if (header.alg !== "RS256") throw new Error("Invalid sign-in token.");

  let jwk = (await getGoogleKeys()).find((k) => k.kid === header.kid);
  if (!jwk) jwk = (await getGoogleKeys(true)).find((k) => k.kid === header.kid); // keys rotate
  if (!jwk) throw new Error("Invalid sign-in token.");

  const valid = verify("RSA-SHA256", Buffer.from(`${h}.${p}`), createPublicKey({ key: jwk, format: "jwk" }), decode(s));
  if (!valid) throw new Error("Invalid sign-in token.");

  const now = Math.floor(Date.now() / 1000);
  const issuerOk = payload.iss === "https://accounts.google.com" || payload.iss === "accounts.google.com";
  if (!issuerOk || payload.aud !== clientId || !payload.exp || payload.exp < now - 30) {
    throw new Error("Invalid sign-in token.");
  }
  if (!payload.sub) throw new Error("Invalid sign-in token.");
  // A Google account with an unverified email shouldn't be able to vote.
  if (payload.email && payload.email_verified === false) throw new Error("Your Google email is not verified.");

  return { sub: payload.sub, name: payload.given_name || payload.name || "Voter" };
}
