import { appendFile, mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Employee } from "../nomination";
import { lockMinutes, maxWrongPasswords } from "./types";
import type { Approval, Login, SavedNomination, Session, SignedCopy, Store } from "./types";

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

type Accounts = {
  accounts: (Login & { employee: Employee; wrong: number })[];
  sessions: Session[];
};
const accountsPath = path.join(folder, "accounts.json");

async function readAccounts(): Promise<Accounts> {
  try {
    return JSON.parse(await readFile(accountsPath, "utf8"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return { accounts: [], sessions: [] };
    throw error;
  }
}

const changeAccounts = <T>(change: (all: Accounts) => T) =>
  oneAtATime(async () => {
    const all = await readAccounts();
    const result = change(all);
    await mkdir(folder, { recursive: true });
    // Written beside the old file first, so a stop halfway never leaves a broken one.
    await writeFile(`${accountsPath}.new`, JSON.stringify(all, null, 2), "utf8");
    await rename(`${accountsPath}.new`, accountsPath);
    return result;
  });

const byCivilId = (all: Accounts, civilId: string) => all.accounts.find((a) => a.employee.civilId === civilId);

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

  addAccount: (employee, passwordHash) =>
    changeAccounts((all) => {
      if (byCivilId(all, employee.civilId)) return false;
      all.accounts.push({ employee, passwordHash, wrong: 0 });
      return true;
    }),

  updateAccount: (employee) =>
    changeAccounts((all) => {
      const account = byCivilId(all, employee.civilId);
      if (account) account.employee = employee;
    }),

  findLogin: async (civilId) => byCivilId(await readAccounts(), civilId),

  recordLogin: (civilId, right) =>
    changeAccounts((all) => {
      const account = byCivilId(all, civilId);
      if (!account) return;
      account.wrong = right ? 0 : account.wrong + 1;
      if (account.wrong < maxWrongPasswords) return;
      account.wrong = 0;
      account.lockedUntil = new Date(Date.now() + lockMinutes * 60_000).toISOString();
    }),

  addSession: (session) =>
    changeAccounts((all) => {
      const now = new Date().toISOString();
      all.sessions = [...all.sessions.filter((s) => s.expiresAt > now), session];
    }),

  async findSession(id) {
    const all = await readAccounts();
    const session = all.sessions.find((s) => s.id === id && s.expiresAt > new Date().toISOString());
    return session && byCivilId(all, session.civilId)?.employee;
  },

  removeSession: (id) =>
    changeAccounts((all) => {
      all.sessions = all.sessions.filter((s) => s.id !== id);
    }),
};
