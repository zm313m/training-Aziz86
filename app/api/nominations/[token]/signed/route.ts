import { detectType, maxSignedBytes, signedTypes, type UploadError } from "@/lib/signed-file";
import { findByToken, readSignedCopy, saveSignedCopy } from "@/lib/storage";

type Context = { params: Promise<{ token: string }> };

const refuse = (error: UploadError, status: number) => Response.json({ error }, { status });

/** Receives the signed form. */
export async function POST(request: Request, { params }: Context) {
  // Refuse a huge upload before reading it. The extra room is for the form wrapper.
  const length = Number(request.headers.get("content-length"));
  if (!length) return refuse("failed", 411);
  if (length > maxSignedBytes + 10_000) return refuse("size", 413);

  try {
    const found = await findByToken((await params).token);
    if (!found) return refuse("failed", 404);
    if (!found.canSign) return refuse("failed", 409);

    const file = (await request.formData()).get("file");
    if (!(file instanceof File) || file.size === 0) return refuse("missing", 400);
    if (file.size > maxSignedBytes) return refuse("size", 413);

    const bytes = new Uint8Array(await file.arrayBuffer());
    const type = detectType(bytes);
    if (!type) return refuse("type", 415);

    await saveSignedCopy(found.nomination.reference, type, bytes);
    return Response.json({ ok: true });
  } catch (error) {
    console.error("Could not save signed form", error);
    return refuse("failed", 500);
  }
}

/** Shows the signed form to whoever holds the private address. */
export async function GET(_request: Request, { params }: Context) {
  const found = await findByToken((await params).token);
  if (!found?.signed) return new Response(null, { status: 404 });

  return new Response(new Uint8Array(await readSignedCopy(found.signed)), {
    headers: {
      "Content-Type": signedTypes[found.signed.type],
      "Content-Disposition": `inline; filename="${found.signed.reference}.${found.signed.type}"`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}
