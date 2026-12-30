import type { Dictionary } from "./dictionary";
import type { Text } from "./i18n";

export const pageSize = 20;
export const statuses = ["review", "approved", "rejected", "received"] as const;

/** An empty text means "all", and so does staff 0. */
export type Filters = { search: string; category: string; status: string; staff: number; page: number };
export const noFilters: Filters = { search: "", category: "", status: "", staff: 0, page: 1 };

export type ListedRequest = {
  id: number;
  reference: string;
  fullName: string;
  entity: string;
  /** YYYY-MM-DD, in Kuwait */
  day: string;
  status: keyof Dictionary["status"];
  category: string;
  program: Text;
  /** Who looks after it */
  staffName?: string;
};
export type RequestPage = { total: number; rows: ListedRequest[] };
