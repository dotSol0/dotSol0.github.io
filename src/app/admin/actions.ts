"use server";

import { redirect } from "next/navigation";
import { checkPassword, endSession, startSession } from "@/lib/auth";

/** At most this many wrong passwords per window, across all visitors. */
const MAX_FAILURES = 10;
const WINDOW_MS = 10 * 60 * 1000;
let attempts: number[] = [];

export async function login(_prev: string | null, form: FormData): Promise<string | null> {
  const now = Date.now();
  attempts = attempts.filter((t) => now - t < WINDOW_MS);
  if (attempts.length >= MAX_FAILURES) return "Too many attempts. Wait 10 minutes and try again.";
  // Counted before the check, so parallel guesses can't slip past the limit.
  attempts.push(now);

  const password = form.get("password");
  if (typeof password !== "string" || !(await checkPassword(password))) return "That password isn't right.";

  attempts = [];
  await startSession();
  redirect("/admin");
}

export async function logout(): Promise<void> {
  await endSession();
  redirect("/admin");
}
