import { createHash, randomBytes } from "node:crypto";

export const SESSION_COOKIE = "taskflow_session";
export const SESSION_LIFETIME_SECONDS = 60 * 60 * 24 * 7;

export function newSessionToken() {
  return randomBytes(32).toString("base64url");
}

export function digest(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

export function sessionTokenHash(token: string | undefined) {
  return token && /^[A-Za-z0-9_-]{43}$/.test(token)
    ? digest(token)
    : null;
}
