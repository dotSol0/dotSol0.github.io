import { createHmac, scrypt, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

/**
 * The single place that decides who may edit the site.
 *
 * There is one password. `npm run set-password` stores a salted scrypt hash
 * of it as ADMIN_PASSWORD_HASH ("salt:hash", in hex). Signing in sets a cookie
 * signed with that value, so changing the password signs everyone out.
 * With no password set, the editor is locked for everyone, locally too.
 */
const COOKIE = "admin_session";
const SESSION_SECONDS = 7 * 24 * 60 * 60;
const KEY_BYTES = 64;

export const LOCKED_MESSAGE =
  "You're signed out. Sign in at /admin in another tab, then try again here.";

function credential() {
  const stored = process.env.ADMIN_PASSWORD_HASH ?? "";
  const match = /^([0-9a-f]{32}):([0-9a-f]{128})$/.exec(stored);
  return match ? { stored, salt: Buffer.from(match[1], "hex"), hash: Buffer.from(match[2], "hex") } : null;
}

export function passwordIsSet(): boolean {
  return credential() !== null;
}

function sign(expires: string, key: string): Buffer {
  return createHmac("sha256", key).update(`admin-session:${expires}`).digest();
}

export async function canEdit(): Promise<boolean> {
  const token = (await cookies()).get(COOKIE)?.value;
  const cred = credential();
  const match = /^(\d{1,15})\.([0-9a-f]{64})$/.exec(token ?? "");
  if (!cred || !match) return false;
  return timingSafeEqual(Buffer.from(match[2], "hex"), sign(match[1], cred.stored)) && Number(match[1]) > Date.now();
}

export async function checkPassword(password: string): Promise<boolean> {
  const cred = credential();
  if (!cred || password.length > 1024) return false;
  const hash = await new Promise<Buffer>((resolve, reject) =>
    scrypt(password, cred.salt, KEY_BYTES, (err, key) => (err ? reject(err) : resolve(key))),
  );
  return timingSafeEqual(hash, cred.hash);
}

/** Call only from a Server Action or Route Handler, after checkPassword. */
export async function startSession(): Promise<void> {
  const cred = credential();
  if (!cred) throw new Error("No admin password is set.");
  const expires = String(Date.now() + SESSION_SECONDS * 1000);
  (await cookies()).set(COOKIE, `${expires}.${sign(expires, cred.stored).toString("hex")}`, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
}

export async function endSession(): Promise<void> {
  (await cookies()).delete(COOKIE);
}
