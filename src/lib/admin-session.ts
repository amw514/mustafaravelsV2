// Admin session token: "<issuedAt>.<HMAC(issuedAt)>" keyed by ADMIN_SECRET.
// Each login gets its own token, and a token stops working after
// SESSION_MAX_AGE even if the cookie is kept. Rotating ADMIN_SECRET signs
// everyone out at once. Works in the proxy and in Node.
export const ADMIN_COOKIE = "mt_admin";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 14; // seconds

async function hmac(key: string, data: string) {
  const k = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(key),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(data));
  return Buffer.from(sig).toString("base64url");
}

// Constant-time string comparison (avoids leaking how many characters match).
function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function sessionToken(now: number) {
  const secret = process.env.ADMIN_SECRET;
  if (!secret) throw new Error("ADMIN_SECRET is not set");
  const issuedAt = Math.floor(now / 1000);
  return `${issuedAt}.${await hmac(secret, `mustafa-admin-v2:${issuedAt}`)}`;
}

export async function isValidSession(token: string | undefined, now: number) {
  const secret = process.env.ADMIN_SECRET;
  if (!token || !secret) return false;
  const [issued, sig] = token.split(".");
  const issuedAt = Number(issued);
  if (!Number.isInteger(issuedAt) || !sig) return false;
  const age = now / 1000 - issuedAt;
  if (age < -60 || age > SESSION_MAX_AGE) return false;
  return safeEqual(sig, await hmac(secret, `mustafa-admin-v2:${issuedAt}`));
}
