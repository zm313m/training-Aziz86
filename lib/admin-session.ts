import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import type { Failure } from "./admin-texts";
import type { Lang } from "./i18n";
import { ask, call, SupabaseError } from "./supabase";

// Server only. Supabase checks the password and gives a token that lasts about an hour.
// The token stays in a cookie that the page's own code cannot read. After it ends, the admin signs in again.
const cookieName = "admin-session";

const isAdmin = (token: string) => call<boolean>("is_admin", {}, token);

/** Ends a token at Supabase. The cookie is removed even if Supabase does not answer. */
const revoke = (token: string) => ask("auth/v1/logout?scope=local", { method: "POST", token }).catch(() => undefined);

/** Signs an admin in. Gives the reason if it was refused. */
export async function startAdminSession(email: string, password: string): Promise<Failure | undefined> {
  let session: { access_token: string; expires_in: number };
  try {
    session = await ask("auth/v1/token?grant_type=password", { method: "POST", body: { email, password } });
  } catch (error) {
    if (error instanceof SupabaseError && error.status === 429) return "tooMany";
    if (error instanceof SupabaseError && error.status === 400) return "wrongLogin";
    throw error;
  }
  if (!(await isAdmin(session.access_token))) {
    await revoke(session.access_token);
    return "notAdmin";
  }
  (await cookies()).set(cookieName, session.access_token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: session.expires_in,
  });
}

export async function endAdminSession() {
  const jar = await cookies();
  const token = jar.get(cookieName)?.value;
  jar.delete(cookieName);
  if (token) await revoke(token);
}

/** The signed-in admin's token, or undefined. Checked with the database once per page. */
export const getAdmin = cache(async () => {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) return undefined;
  try {
    return (await isAdmin(token)) ? token : undefined;
  } catch (error) {
    if (error instanceof SupabaseError && [401, 403].includes(error.status)) return undefined;
    throw error;
  }
});

/** For every admin page: sends anyone else to the sign-in page. */
export async function requireAdmin(lang: Lang) {
  return (await getAdmin()) ?? redirect(`/${lang}/admin/sign-in`);
}
