import { randomBytes } from "node:crypto";
import { maxPrograms, type ErrorCode, type Nomination } from "./nomination";
import type { SignedType } from "./signed-file";
import { fileStore } from "./stores/files";
import { postgresStore } from "./stores/postgres";
import type { SignedCopy } from "./stores/types";

export type { SavedNomination } from "./stores/types";

// Server only. With a database address, everything is kept there. Without one, in the data folder.
const databaseUrl = process.env.DATABASE_URL;
const store = databaseUrl ? postgresStore(databaseUrl) : fileStore;

/** Saves a nomination, unless it takes the participant over the season's limit. */
export async function saveNomination(
  programs: string[],
  values: Nomination,
): Promise<{ token: string } | { error: ErrorCode }> {
  const token = randomBytes(24).toString("base64url");
  const problem = await store.addNomination(
    {
      ...values,
      reference: `TR-${randomBytes(4).toString("hex").toUpperCase()}`,
      token,
      managerToken: randomBytes(24).toString("base64url"),
      submittedAt: new Date().toISOString(),
      programs,
    },
    (earlier) => {
      if (programs.some((key) => earlier.includes(key))) return "programsRepeated";
      if (earlier.length + programs.length > maxPrograms) return "programsLimit";
    },
  );
  return problem ? { error: problem } : { token };
}

async function find(field: "token" | "managerToken", value: string) {
  if (!/^[\w-]{32}$/.test(value)) return undefined;
  const found = await store.find(field, value);
  // Forms from before online approval go straight to paper.
  return found && { ...found, canSign: Boolean(found.approval) || !found.nomination.managerToken };
}

/** Finds a nomination by the participant's private address. */
export const findByToken = (token: string) => find("token", token);

/** Finds a nomination by the manager's private address. */
export const findByManagerToken = (managerToken: string) => find("managerToken", managerToken);

/** Records the manager's choice. The first one counts and is never replaced. */
export async function saveApproval(managerToken: string, approved: string[]) {
  const found = await findByManagerToken(managerToken);
  if (!found) return false;
  if (found.approval) return true;
  const { reference, programs } = found.nomination;
  const chosen = programs.filter((key) => approved.includes(key));
  if (chosen.length === 0) return false;
  await store.addApproval({ reference, approved: chosen, decidedAt: new Date().toISOString() });
  return true;
}

export const saveSignedCopy = (reference: string, type: SignedType, bytes: Uint8Array) =>
  store.saveSigned({ reference, type, receivedAt: new Date().toISOString() }, bytes);

export const readSignedCopy = (copy: SignedCopy) => store.readSigned(copy);
