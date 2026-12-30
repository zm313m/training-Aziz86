import { ask } from "./supabase";

// Server only. The first cookie proves who is signed in and lasts about an hour. The second gets a new one
// when it ends, so that people stay signed in for a week. The page's own code can read neither.
export const accessCookie = "session";
export const refreshCookie = "session-refresh";
const week = 7 * 24 * 60 * 60;

export type Session = { access_token: string; refresh_token: string; expires_in: number };

const options = (maxAge: number) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge,
});

/** Both cookies of a session, ready to be set. The first is given up a minute early, so it never ends midway. */
export const sessionCookies = (s: Session) => [
  { name: accessCookie, value: s.access_token, ...options(Math.max(s.expires_in - 60, 1)) },
  { name: refreshCookie, value: s.refresh_token, ...options(week) },
];

export const renewSession = (refreshToken: string) =>
  ask<Session>("auth/v1/token?grant_type=refresh_token", { method: "POST", body: { refresh_token: refreshToken } });
