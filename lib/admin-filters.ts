import type { Dictionary } from "./dictionary";
import type { Text } from "./i18n";

export const pageSize = 20;
export const statuses = ["review", "approved", "rejected", "received"] as const;

/** An empty text means "all". */
export type Filters = { search: string; category: string; status: string; page: number };
export const noFilters: Filters = { search: "", category: "", status: "", page: 1 };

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
};
export type RequestPage = { total: number; rows: ListedRequest[] };
