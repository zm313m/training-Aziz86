"use server";

import { revalidatePath } from "next/cache";
import type { Dictionary } from "./dictionary";
import { maxPhotoBytes } from "./photo";
import { removePhoto, savePhoto } from "./photo-store";
import { getAccount, type Account } from "./session";
import { detectType } from "./signed-file";

export type PhotoResult = "ok" | keyof Dictionary["photoErrors"];

/** Changes the signed-in person's photo, then shows it on every screen. */
async function change(work: (account: Account) => Promise<unknown>): Promise<PhotoResult> {
  try {
    const account = await getAccount();
    if (!account) return "signedOut";
    await work(account);
    revalidatePath("/", "layout");
    return "ok";
  } catch (error) {
    console.error("Could not change the photo", error);
    return "failed";
  }
}

export async function uploadPhoto(form: FormData): Promise<PhotoResult> {
  const file = form.get("photo");
  if (!(file instanceof File) || file.size === 0) return "type";
  if (file.size > maxPhotoBytes) return "failed";
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (detectType(bytes) !== "jpg") return "type";
  return change(({ token, id }) => savePhoto(token, id, bytes));
}

export const deletePhoto = async () => change(({ token, id }) => removePhoto(token, id));
