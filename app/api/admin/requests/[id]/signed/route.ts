import { getAdmin } from "@/lib/admin-session";
import { findSignedForm, isId } from "@/lib/admin-store";
import { showSignedForm } from "@/lib/show-signed-form";

/** Shows a request's signed form to an admin. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const token = await getAdmin();
  if (!token) return new Response(null, { status: 401 });
  return showSignedForm(isId(id) ? await findSignedForm(token, id) : undefined);
}
