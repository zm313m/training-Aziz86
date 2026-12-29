// The published site cannot receive more than 4.5 MB in one request.
export const maxSignedBytes = 4 * 1024 * 1024;

export const signedTypes = { pdf: "application/pdf", jpg: "image/jpeg", png: "image/png" } as const;
export type SignedType = keyof typeof signedTypes;
/** A saved form, with its file as base64 */
export type SignedForm = { reference: string; type: string; file: string };
export type UploadError = "missing" | "type" | "size" | "failed";

const signatures: [SignedType, number[]][] = [
  ["pdf", [0x25, 0x50, 0x44, 0x46, 0x2d]],
  ["jpg", [0xff, 0xd8, 0xff]],
  ["png", [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]],
];

/** Finds the real file type from its first bytes, not from its name. */
export const detectType = (bytes: Uint8Array) =>
  signatures.find(([, start]) => start.every((byte, i) => bytes[i] === byte))?.[0];
