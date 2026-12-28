import { randomBytes } from "node:crypto";
import { appendFile, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { maxPrograms, type ErrorCode, type Nomination } from "./nomination";
import type { SignedType } from "./signed-file";

// Server only. Each file holds one JSON record per line.
const folder = path.join(process.cwd(), "data");
const nominationsFile = "nominations.jsonl";
const approvalsFile = "approvals.jsonl";
const signedFile = "signed.jsonl";
const signedFolder = path.join(folder, "signed");

// Forms saved before these two fields were added do not have them.
type AddedLater = "civilId" | "hireDate";

export type SavedNomination = Omit<Nomination, AddedLater> & Partial<Pick<Nomination, AddedLater>> & {
  reference: string;
  /** Secret part of the nomination's own page address */
  token: string;
  /** Secret part of the manager's approval page address. Older forms do not have one. */
  managerToken?: string;
  submittedAt: string;
  /** Requested programs, as "category/program" */
  programs: string[];
};

export type Approval = {
  reference: string;
  approved: string[];
  decidedAt: string;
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

/** Saves a nomination, unless it takes the participant over the season's limit. */
export const saveNomination = (programs: string[], values: Nomination) =>
  oneAtATime(async (): Promise<{ token: string } | { error: ErrorCode }> => {
    const earlier = (await readNominations()).filter((n) => n.civilId === values.civilId).flatMap((n) => n.programs);
    if (programs.some((key) => earlier.includes(key))) return { error: "programsRepeated" };
    if (earlier.length + programs.length > maxPrograms) return { error: "programsLimit" };

    const reference = `TR-${randomBytes(4).toString("hex").toUpperCase()}`;
    const token = randomBytes(24).toString("base64url");
    const managerToken = randomBytes(24).toString("base64url");
    const submittedAt = new Date().toISOString();
    await append(nominationsFile, { reference, token, managerToken, submittedAt, programs, ...values });
    return { token };
  });

async function find(field: "token" | "managerToken", value: string) {
  if (!/^[\w-]{32}$/.test(value)) return undefined;
  const nomination = (await readNominations()).find((n) => n[field] === value);
  if (!nomination) return undefined;
  const { reference, managerToken } = nomination;
  const approval = (await readAll<Approval>(approvalsFile)).find((x) => x.reference === reference);
  const signed = (await readAll<SignedCopy>(signedFile)).findLast((x) => x.reference === reference);
  // Forms from before online approval go straight to paper.
  return { nomination, approval, signed, canSign: Boolean(approval) || !managerToken };
}

/** Finds a nomination by the participant's private address. */
export const findByToken = (token: string) => find("token", token);

/** Finds a nomination by the manager's private address. */
export const findByManagerToken = (managerToken: string) => find("managerToken", managerToken);

/** Records the manager's choice. The first one counts and is never replaced. */
export const saveApproval = (managerToken: string, approved: string[]) =>
  oneAtATime(async () => {
    const found = await findByManagerToken(managerToken);
    if (!found) return false;
    if (found.approval) return true;
    const chosen = found.nomination.programs.filter((key) => approved.includes(key));
    if (chosen.length === 0) return false;
    await append(approvalsFile, {
      reference: found.nomination.reference,
      approved: chosen,
      decidedAt: new Date().toISOString(),
    } satisfies Approval);
    return true;
  });

const signedPath = (reference: string, type: SignedType) => path.join(signedFolder, `${reference}.${type}`);

export async function saveSignedCopy(reference: string, type: SignedType, bytes: Uint8Array) {
  await mkdir(signedFolder, { recursive: true });
  await writeFile(signedPath(reference, type), bytes);
  await append(signedFile, { reference, type, receivedAt: new Date().toISOString() });
}

export const readSignedCopy = (copy: SignedCopy) => readFile(signedPath(copy.reference, copy.type));
