import { getAccount } from "@/lib/session";

/** How many approvals the signed-in person has not opened yet, for the bell. */
export async function GET() {
  const account = await getAccount().catch(() => undefined);
  return account
    ? Response.json({ count: account.newDecisions }, { headers: { "Cache-Control": "no-store" } })
    : new Response(null, { status: 401 });
}
