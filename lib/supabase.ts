// Server only. This key is made to be public: it can do only what the database allows it,
// which is to read programs and to call the functions in supabase/migrations.
// An admin also sends the token from signing in, and the database then allows more.
// Both can be set in .env.local. Without it, as on the published site, these values are used.
const project = process.env.SUPABASE_URL?.trim() || "https://hlvglnpqgrljqvaaltam.supabase.co";
const publicKey = process.env.SUPABASE_PUBLISHABLE_KEY?.trim() || "sb_publishable_fHvjfMDLLeWpEctiALj0qA_uXjHMDaR";
const origin = new URL(project).origin;

/** An answer that is not a success. The full text can repeat personal details, so only its code is kept. */
export class SupabaseError extends Error {
  constructor(readonly status: number, readonly code: string) {
    super(`Supabase answered ${status} ${code}`);
  }
}

type Options = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: object;
  /** Proof of who signed in. Without it, the call is made as a visitor. */
  token?: string;
};

/** One request to Supabase, as it is. Anything but a success is thrown. */
export async function fetchFrom(path: string, { token, headers, ...init }: RequestInit & { headers?: Record<string, string>; token?: string }) {
  const response = await fetch(`${origin}/${path}`, {
    ...init,
    headers: { apikey: publicKey, ...headers, ...(token && { Authorization: `Bearer ${token}` }) },
    cache: "no-store",
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) {
    const found = (await response.json().catch(() => ({}))) as { code?: string; error_code?: string };
    throw new SupabaseError(response.status, String(found.error_code ?? found.code ?? ""));
  }
  return response;
}

/** Sends JSON and reads the JSON that comes back. */
export async function ask<T>(path: string, { method = "GET", body, token }: Options = {}): Promise<T> {
  const headers = { "Content-Type": "application/json", Prefer: "return=representation" };
  const response = await fetchFrom(path, { method, headers, body: body && JSON.stringify(body), token });
  const text = await response.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

/** Reads rows of a table that everyone may read. */
export const readRows = <Row>(table: string, filter: Record<string, string>) =>
  ask<Row[]>(`rest/v1/${table}?${new URLSearchParams(filter)}`);

/** Calls one of the database's functions. */
export const call = <T>(name: string, values: object, token?: string) =>
  ask<T>(`rest/v1/rpc/${name}`, { method: "POST", body: values, token });
