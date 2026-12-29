import { findByToken, readSignedFile, saveSignedFile } from "@/lib/request-store";
import { detectType, maxSignedBytes, type UploadError } from "@/lib/signed-file";

type Context = { params: Promise<{ token: string }> };

const refuse = (error: UploadError, status: number) => Response.json({ error }, { status });

/** Receives the signed form. */
export async function POST(request: Request, { params }: Context) {
  // Refuse a huge upload before reading it. The extra room is for the form wrapper.
  const length = Number(request.headers.get("content-length"));
  if (!length) return refuse("failed", 411);
  if (length > maxSignedBytes + 10_000) return refuse("size", 413);

  try {
    const { token } = await params;
    const found = await findByToken(token);
    if (!found) return refuse("failed", 404);
    if (found.decision !== "approved") return refuse("failed", 409);

    const file = (await request.formData()).get("file");
    if (!(file instanceof File) || file.size === 0) return refuse("missing", 400);
    if (file.size > maxSignedBytes) return refuse("size", 413);

    const bytes = new Uint8Array(await file.arrayBuffer());
    const type = detectType(bytes);
    if (!type) return refuse("type", 415);

    await saveSignedFile(token, type, bytes);
    return Response.json({ ok: true });
  } catch (error) {
    console.error("Could not save signed form", error);
    return refuse("failed", 500);
  }
}

/** Shows the signed form to whoever holds the private address. */
export async function GET(_request: Request, { params }: Context) {
  const { token } = await params;
  const signed = await readSignedFile(token);
  if (!signed) return new Response(null, { status: 404 });

  return new Response(new Uint8Array(signed.file), {
    headers: {
      "Content-Type": signed.type,
      "Content-Disposition": `inline; filename="${signed.reference}.${signed.type.split("/")[1]}"`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}
