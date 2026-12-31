import { NextResponse, type NextRequest } from "next/server";
import { accessCookie, refreshCookie, renewSession, sessionCookies } from "@/lib/session-cookies";
import { SupabaseError } from "@/lib/supabase";

// Open without an account: the home page, where people sign in, the pages for a forgotten password, the manager's private link and the link to join the staff.
const open = /^\/(ar|en)(\/(sign-in|forgot-password|new-password|approval\/[^/]+|admin\/join\/[^/]+))?\/?$/;

/**
 * Runs before every page. Renews a session that has ended, and sends visitors to the home page to sign in.
 * It only looks for the cookie: each page then checks with the database who it belongs to.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const refreshToken = request.cookies.get(refreshCookie)?.value;
  let renewed: ReturnType<typeof sessionCookies> = [];
  let ended = false;

  if (!request.cookies.has(accessCookie) && refreshToken) {
    try {
      renewed = sessionCookies(await renewSession(refreshToken));
      for (const { name, value } of renewed) request.cookies.set(name, value);
    } catch (error) {
      ended = error instanceof SupabaseError && error.status < 500 && error.status !== 429;
      if (!ended) console.error("Could not renew the session", error);
    }
  }

  const mustSignIn = !request.cookies.has(accessCookie) && !open.test(pathname);
  let response: NextResponse;
  // Only pages are sent elsewhere. A form that is being sent, or a file, gets its own answer.
  if (mustSignIn && request.method === "GET" && !pathname.startsWith("/api/")) {
    const lang = pathname.split("/")[1] === "en" ? "en" : "ar";
    const url = new URL(`/${lang}`, request.url);
    url.searchParams.set("next", pathname);
    response = NextResponse.redirect(url);
  } else {
    response = NextResponse.next({ request });
  }
  for (const cookie of renewed) response.cookies.set(cookie);
  if (ended) response.cookies.delete(refreshCookie);
  return response;
}

// Not for the site's own scripts, styles and pictures.
export const config = { matcher: ["/((?!_next/|.*\\.).*)"] };
