import { showApprovalPhoto } from "@/lib/photo-store";
import { getAccount } from "@/lib/session";

/** Shows a direct manager the photo of the person who sent them this request. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const account = await getAccount();
  if (!account) return new Response(null, { status: 401 });
  return showApprovalPhoto(account.token, (await params).id);
}
