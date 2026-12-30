import { getStaff } from "@/lib/admin-session";
import { findSignedForm, isId } from "@/lib/admin-store";
import { showSignedForm } from "@/lib/show-signed-form";

/** Shows a request's signed form to the staff who look after it. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const staff = await getStaff();
  if (!staff) return new Response(null, { status: 401 });
  return showSignedForm(isId(id) ? await findSignedForm(staff.token, id) : undefined);
}
