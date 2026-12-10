import { cookies } from "next/headers";
const COOKIE = "siteplan_admin";
const enc = new TextEncoder();
function bytesToHex(bytes: ArrayBuffer) { return Array.from(new Uint8Array(bytes)).map(x => x.toString(16).padStart(2, "0")).join(""); }
async function sign(value: string) {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("SESSION_SECRET غير مضبوط");
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return bytesToHex(await crypto.subtle.sign("HMAC", key, enc.encode(value)));
}
export async function createSession() {
  const value = String(Date.now());
  const signature = await sign(value);
  cookies().set(COOKIE, value + "." + signature, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 60 * 60 * 24 * 7 });
}
export async function isAdmin() {
  const token = cookies().get(COOKIE)?.value;
  if (!token) return false;
  const [value, signature] = token.split(".");
  if (!value || !signature) return false;
  try { return signature === await sign(value) && Date.now() - Number(value) < 7 * 86400000; } catch { return false; }
}
export function clearSession() { cookies().delete(COOKIE); }