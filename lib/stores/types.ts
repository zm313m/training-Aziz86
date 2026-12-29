import type { ErrorCode, Nomination } from "../nomination";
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
};
