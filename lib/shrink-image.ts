const longestSide = 2400;

/** Makes a large photo smaller in the browser, still clear enough to read. Other files stay as they are. */
export async function shrinkImage(file: File, limit: number): Promise<File> {
  if (file.size <= limit || !file.type.startsWith("image/")) return file;
  try {
    const image = await createImageBitmap(file);
    const scale = Math.min(1, longestSide / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(image.width * scale);
    canvas.height = Math.round(image.height * scale);
    canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height);
    image.close();
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.85));
    return blob && blob.size < file.size ? new File([blob], "signed-form.jpg", { type: "image/jpeg" }) : file;
  } catch {
    return file;
  }
}
