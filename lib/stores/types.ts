import type { Employee, ErrorCode, Nomination } from "../nomination";
import type { SignedType } from "../signed-file";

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

export type Login = { passwordHash: string; /** Set after too many wrong passwords */ lockedUntil?: string };

export type Session = {
  /** Fingerprint of the secret kept in the browser */
  id: string;
  civilId: string;
  expiresAt: string;
};

/** After this many wrong passwords in a row, the account rests for a while. */
export const maxWrongPasswords = 5;
export const lockMinutes = 15;

export type Found = { nomination: SavedNomination; approval?: Approval; signed?: SignedCopy };

/** What a place that keeps nominations must be able to do. */
export type Store = {
  /** Saves unless `check` finds a problem with the programs the same person asked for earlier. */
  addNomination(
    nomination: SavedNomination,
    check: (earlier: string[]) => ErrorCode | undefined,
  ): Promise<ErrorCode | undefined>;
  find(field: "token" | "managerToken", value: string): Promise<Found | undefined>;
  /** Keeps the first approval of a nomination and ignores any later one. */
  addApproval(approval: Approval): Promise<void>;
  saveSigned(copy: SignedCopy, bytes: Uint8Array): Promise<void>;
  readSigned(copy: SignedCopy): Promise<Uint8Array>;

  /** False if this civil ID already has an account. */
  addAccount(employee: Employee, passwordHash: string): Promise<boolean>;
  updateAccount(employee: Employee): Promise<void>;
  findLogin(civilId: string): Promise<Login | undefined>;
  /** Counts wrong passwords, and starts again after a right one. */
  recordLogin(civilId: string, right: boolean): Promise<void>;
  addSession(session: Session): Promise<void>;
  findSession(id: string): Promise<Employee | undefined>;
  removeSession(id: string): Promise<void>;
};
