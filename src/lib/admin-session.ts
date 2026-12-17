// Admin session token: an HMAC of a fixed label keyed by ADMIN_SECRET.
// Rotating ADMIN_SECRET signs everyone out. Works in the proxy and in Node.
export const ADMIN_COOKIE = "mt_admin";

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

export async function sessionToken() {
  const secret = process.env.ADMIN_SECRET;
  if (!secret) throw new Error("ADMIN_SECRET is not set");
  return hmac(secret, "mustafa-admin-v1");
}

export async function isValidSession(token: string | undefined) {
  if (!token || !process.env.ADMIN_SECRET) return false;
  return token === (await sessionToken());
}
