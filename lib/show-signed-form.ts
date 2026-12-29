import type { SignedForm } from "./signed-file";

/** Sends a signed form to the browser to be shown. */
export function showSignedForm(form: SignedForm | null | undefined) {
  if (!form) return new Response(null, { status: 404 });
  return new Response(Uint8Array.from(Buffer.from(form.file, "base64")), {
    headers: {
      "Content-Type": form.type,
      "Content-Disposition": `inline; filename="${form.reference}.${form.type.split("/")[1]}"`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}
