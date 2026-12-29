import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { cache } from "react";
import { accountsReady, addSession, findSession, removeSession } from "./account-store";
import type { Employee } from "./nomination";

// Server only. The browser holds a random secret, and only its fingerprint is saved.
const cookieName = "employee-session";
const lifetime = 7 * 24 * 60 * 60;

const fingerprint = (secret: string) => createHash("sha256").update(secret).digest("hex");

export async function startSession(civilId: string) {
  const secret = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + lifetime * 1000);
  await addSession(fingerprint(secret), civilId, expiresAt);
  (await cookies()).set(cookieName, secret, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function endSession() {
  const jar = await cookies();
  const secret = jar.get(cookieName)?.value;
  jar.delete(cookieName);
  if (secret) await removeSession(fingerprint(secret));
}

/** The signed-in employee's details, or undefined. Asked once per page. */
export const getEmployee = cache(async (): Promise<Employee | undefined> => {
  const secret = (await cookies()).get(cookieName)?.value;
  if (!accountsReady || !secret) return undefined;
  try {
    return await findSession(fingerprint(secret));
  } catch (error) {
    console.error("Could not read the session", error);
    return undefined;
  }
});
