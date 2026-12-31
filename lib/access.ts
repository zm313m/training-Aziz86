import type { Program } from "./programs";

export const roles = ["admin", "director", "supervisor", "head", "employee"] as const;
export type Role = (typeof roles)[number];

/** Directors, supervisors and section heads: each looks after the categories given to them. */
export const leaders = ["director", "supervisor", "head"] as const;
export type Leader = (typeof leaders)[number];
export const isLeader = (role: Role | undefined): role is Leader => leaders.some((r) => r === role);

/** What a signed-in staff member may do. The database checks the same rules again. */
export type Access = { id: number; name: string; role: Role; categories: string[]; canEditPrograms: boolean; /** For an admin: how many questions wait for an answer */ openQuestions?: number };

export const isAdmin = (a: Access) => a.role === "admin";

/** Gives programs to others: an admin everywhere, a leader in the categories given to them. */
export const canDistribute = (a: Access) => a.role !== "employee";
export const canEditPrograms = (a: Access) => isAdmin(a) || (isLeader(a.role) && a.canEditPrograms);

/** For an admin every category, for a leader only their own. */
export const inCategories = (a: Access, category: string) =>
  isAdmin(a) || (isLeader(a.role) && a.categories.includes(category));

/** Reads and decides the requests of this program. */
export const looksAfter = (a: Access, program: Program) =>
  inCategories(a, program.category) || program.staffId === a.id;
