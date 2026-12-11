import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "dzrt_admin_session";
const SESSION_SECONDS = 8 * 60 * 60;

function signature(payload: string) {
  const secret = process.env.DZRT_ADMIN_SESSION_SECRET;
  if (!secret) throw new Error("Admin session secret is not configured");
  return createHmac("sha256", secret).update(payload).digest("hex");
}

export function verifyPin(pin: string) {
  const expected = process.env.DZRT_ADMIN_PIN;
  if (!expected || !/^\d{6}$/.test(pin)) return false;
  const a = Buffer.from(pin);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function createAdminSession() {
  const expires = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
  const nonce = randomBytes(16).toString("hex");
  const payload = `${expires}.${nonce}`;
  return { value: `${payload}.${signature(payload)}`, expires };
}

export function isAdminSessionValid(value?: string) {
  if (!value) return false;
  const parts = value.split(".");
  if (parts.length !== 3) return false;
  const [expiresText, nonce, supplied] = parts;
  if (!/^\d+$/.test(expiresText) || !/^[a-f0-9]{32}$/.test(nonce) || !/^[a-f0-9]{64}$/.test(supplied)) return false;
  const expires = Number(expiresText);
  const now = Math.floor(Date.now() / 1000);
  if (!Number.isSafeInteger(expires) || expires <= now || expires > now + SESSION_SECONDS) return false;
  const expected = Buffer.from(signature(`${expiresText}.${nonce}`), "hex");
  const actual = Buffer.from(supplied, "hex");
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export function currentAdminSessionIsValid() {
  return isAdminSessionValid(cookies().get(COOKIE_NAME)?.value);
}

export const adminCookieName = COOKIE_NAME;
export const adminSessionSeconds = SESSION_SECONDS;
