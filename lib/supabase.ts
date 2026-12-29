// Server only. This key is made to be public: it can do only what the database allows it,
// which is to read programs and to call the functions in supabase/migrations.
// Both can be set in .env.local. Without it, as on the published site, these values are used.
const project = process.env.SUPABASE_URL?.trim() || "https://hlvglnpqgrljqvaaltam.supabase.co";
const publicKey = process.env.SUPABASE_PUBLISHABLE_KEY?.trim() || "sb_publishable_fHvjfMDLLeWpEctiALj0qA_uXjHMDaR";
const url = `${new URL(project).origin}/rest/v1`;

async function ask<T>(path: string, body?: object): Promise<T> {
  const response = await fetch(`${url}/${path}`, {
    method: body ? "POST" : "GET",
    headers: { apikey: publicKey, "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
    cache: "no-store",
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) {
    // The full answer can repeat personal details, so only its code is kept.
    const { code } = (await response.json().catch(() => ({}))) as { code?: string };
    throw new Error(`Supabase answered ${response.status} ${code ?? ""}`);
  }
  const text = await response.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

/** Reads rows of a table that everyone may read. */
export const readRows = <Row>(table: string, filter: Record<string, string>) =>
  ask<Row[]>(`${table}?${new URLSearchParams(filter)}`);

/** Calls one of the database's functions. */
export const call = <T>(name: string, values: object) => ask<T>(`rpc/${name}`, values);
