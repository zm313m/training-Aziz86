import { showOwnPhoto } from "@/lib/photo-store";
import { getAccount } from "@/lib/session";

/** Shows the signed-in person their own photo. */
export async function GET() {
  const account = await getAccount();
  return account ? showOwnPhoto(account.token, account.id) : new Response(null, { status: 401 });
}
