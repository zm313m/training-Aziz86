/** Largest saved photo. The bucket has the same limit. A square photo from the browser is far below it. */
export const maxPhotoBytes = 900 * 1024;
const side = 512;

/** The address of a photo. The version changes with the photo, so the browser never shows the one before. */
export const photoSrc = (version: number | null | undefined, requestId?: number | string) =>
  version ? `/api/photo${requestId === undefined ? "" : `/${requestId}`}?v=${version}` : undefined;

/**
 * Cuts the middle square out of a picture, in the browser. The result is a small JPEG without
 * what cameras add to the file, such as the place. Throws when the file is not a picture.
 */
export async function squarePhoto(file: File): Promise<File> {
  const image = await createImageBitmap(file);
  const cut = Math.min(image.width, image.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = side;
  const pen = canvas.getContext("2d");
  if (!pen) throw new Error("No canvas");
  // Transparent pictures get a white background.
  pen.fillStyle = "#fff";
  pen.fillRect(0, 0, side, side);
  pen.drawImage(image, (image.width - cut) / 2, (image.height - cut) / 2, cut, cut, 0, 0, side, side);
  image.close();
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.88));
  if (!blob) throw new Error("No picture");
  return new File([blob], "photo.jpg", { type: "image/jpeg" });
}
