import { randomBytes } from "node:crypto";
import { appendFile, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Nomination } from "./nomination";
import type { SignedType } from "./signed-file";

// Server only. Each file holds one JSON record per line.
const folder = path.join(process.cwd(), "data");
const nominationsFile = "nominations.jsonl";
const signedFile = "signed.jsonl";
const signedFolder = path.join(folder, "signed");

// Forms saved before these two fields were added do not have them.
type AddedLater = "civilId" | "hireDate";

export type SavedNomination = Omit<Nomination, AddedLater> & Partial<Pick<Nomination, AddedLater>> & {
  reference: string;
  /** Secret part of the nomination's own page address */
  token: string;
  submittedAt: string;
  categoryId: string;
  programId: string;
};

export type SignedCopy = {
  reference: string;
  type: SignedType;
  receivedAt: string;
};

async function append(file: string, record: object) {
  await mkdir(folder, { recursive: true });
  await appendFile(path.join(folder, file), `${JSON.stringify(record)}\n`, "utf8");
}

async function readAll<T>(file: string): Promise<T[]> {
  try {
    const text = await readFile(path.join(folder, file), "utf8");
    return text.split("\n").filter(Boolean).map((line) => JSON.parse(line) as T);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

export async function saveNomination(categoryId: string, programId: string, values: Nomination) {
  const reference = `TR-${randomBytes(4).toString("hex").toUpperCase()}`;
  const token = randomBytes(24).toString("base64url");
  const submittedAt = new Date().toISOString();
  await append(nominationsFile, { reference, token, submittedAt, categoryId, programId, ...values });
  return token;
}

/** Finds a nomination by its private address, with the latest signed copy if there is one. */
export async function findByToken(token: string) {
  if (!/^[\w-]{32}$/.test(token)) return undefined;
  const nomination = (await readAll<SavedNomination>(nominationsFile)).find((n) => n.token === token);
  if (!nomination) return undefined;
  const signed = (await readAll<SignedCopy>(signedFile)).findLast((x) => x.reference === nomination.reference);
  return { nomination, signed };
}

const signedPath = (reference: string, type: SignedType) => path.join(signedFolder, `${reference}.${type}`);

export async function saveSignedCopy(reference: string, type: SignedType, bytes: Uint8Array) {
  await mkdir(signedFolder, { recursive: true });
  await writeFile(signedPath(reference, type), bytes);
  await append(signedFile, { reference, type, receivedAt: new Date().toISOString() });
}

export const readSignedCopy = (copy: SignedCopy) => readFile(signedPath(copy.reference, copy.type));
