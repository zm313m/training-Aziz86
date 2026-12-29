import { appendFile, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Approval, SavedNomination, SignedCopy, Store } from "./types";

// Used on your own computer. Each file holds one JSON record per line.
const folder = path.join(process.cwd(), "data");
const nominationsFile = "nominations.jsonl";
const approvalsFile = "approvals.jsonl";
const signedFile = "signed.jsonl";
const signedFolder = path.join(folder, "signed");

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

/** Older forms held one program in two separate fields. */
type StoredNomination = Omit<SavedNomination, "programs"> & {
  programs?: string[];
  categoryId?: string;
  programId?: string;
};

const readNominations = async (): Promise<SavedNomination[]> =>
  (await readAll<StoredNomination>(nominationsFile)).map((n) => ({
    ...n,
    programs: n.programs ?? [`${n.categoryId}/${n.programId}`],
  }));

// Checking and then saving must not overlap with another request doing the same.
let queue: Promise<unknown> = Promise.resolve();
function oneAtATime<T>(work: () => Promise<T>): Promise<T> {
  const result = queue.then(work);
  queue = result.catch(() => undefined);
  return result;
}

const signedPath = ({ reference, type }: SignedCopy) => path.join(signedFolder, `${reference}.${type}`);

export const fileStore: Store = {
  addNomination: (nomination, check) =>
    oneAtATime(async () => {
      const same = (await readNominations()).filter((n) => n.civilId === nomination.civilId);
      const problem = check(same.flatMap((n) => n.programs));
      if (!problem) await append(nominationsFile, nomination);
      return problem;
    }),

  async find(field, value) {
    const nomination = (await readNominations()).find((n) => n[field] === value);
    if (!nomination) return undefined;
    const { reference } = nomination;
    return {
      nomination,
      approval: (await readAll<Approval>(approvalsFile)).find((x) => x.reference === reference),
      signed: (await readAll<SignedCopy>(signedFile)).findLast((x) => x.reference === reference),
    };
  },

  addApproval: (approval) =>
    oneAtATime(async () => {
      const all = await readAll<Approval>(approvalsFile);
      if (!all.some((x) => x.reference === approval.reference)) await append(approvalsFile, approval);
    }),

  async saveSigned(copy, bytes) {
    await mkdir(signedFolder, { recursive: true });
    await writeFile(signedPath(copy), bytes);
    await append(signedFile, copy);
  },

  readSigned: (copy) => readFile(signedPath(copy)),
};
