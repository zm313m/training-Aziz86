import type { Program } from "./programs";

export const roles = ["admin", "head", "employee"] as const;
export type Role = (typeof roles)[number];

/** What a signed-in staff member may do. The database checks the same rules again. */
export type Access = { id: number; name: string; role: Role; categories: string[]; canEditPrograms: boolean; /** For an admin: how many questions wait for an answer */ openQuestions?: number; /** For an admin: how many people wait for a code to choose a new password */ openResets?: number };

export const isAdmin = (a: Access) => a.role === "admin";

/** Gives programs to others: an admin everywhere, a head in the categories given to them. */
export const canDistribute = (a: Access) => a.role !== "employee";
export const canEditPrograms = (a: Access) => isAdmin(a) || (a.role === "head" && a.canEditPrograms);

/** For an admin every category, for a head only their own. */
export const inCategories = (a: Access, category: string) =>
  isAdmin(a) || (a.role === "head" && a.categories.includes(category));

/** Reads and decides the requests of this program. */
export const looksAfter = (a: Access, program: Program) =>
  inCategories(a, program.category) || program.staffId === a.id;
