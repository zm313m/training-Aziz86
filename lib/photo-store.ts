import { call, fetchFrom, SupabaseError } from "./supabase";

// Server only. Photos are in a private bucket, which lets in only the person and their direct managers.

const address = (path: string, reading = false) => `storage/v1/object/${reading ? "authenticated/" : ""}profile-photos/${path}`;
const ownPath = (accountId: string) => `${accountId}/photo`;

/** Adds the person's photo, or puts it in place of the one before. */
export const savePhoto = (token: string, accountId: string, jpeg: Uint8Array<ArrayBuffer>) =>
  fetchFrom(address(ownPath(accountId)), {
    method: "POST",
    headers: { "Content-Type": "image/jpeg", "x-upsert": "true" },
    body: jpeg,
    token,
  });

export async function removePhoto(token: string, accountId: string) {
  await fetchFrom(address(ownPath(accountId)), { method: "DELETE", token });
}

/** The photo as an answer to the browser. It is not kept there, so that nobody finds it after signing out. */
async function showPhoto(token: string, path: string) {
  try {
    const { body } = await fetchFrom(address(path, true), { token });
    return new Response(body, {
      headers: { "Content-Type": "image/jpeg", "X-Content-Type-Options": "nosniff", "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    // Supabase gives the same answer for a photo that is missing and for one that belongs to someone else.
    if (error instanceof SupabaseError && [400, 403, 404].includes(error.status)) return new Response(null, { status: 404 });
    throw error;
  }
}

export const showOwnPhoto = (token: string, accountId: string) => showPhoto(token, ownPath(accountId));

/** The photo of the person who sent this request, for the direct manager it was sent to. */
export async function showApprovalPhoto(token: string, requestId: string) {
  if (!/^\d{1,9}$/.test(requestId)) return new Response(null, { status: 404 });
  const path = await call<string | null>("approval_photo", { p_id: Number(requestId) }, token);
  return path ? showPhoto(token, path) : new Response(null, { status: 404 });
}
