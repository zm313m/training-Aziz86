import { getCategory } from "./categories";
import type { Lang, Text } from "./i18n";

export const season = "2026-2027";

export type Program = {
  id: number;
  /** Id of its category */
  category: string;
  title: Text;
  goal: Text;
  objectives: Record<Lang, string[]>;
  /** First day, YYYY-MM-DD */
  start: string;
  days: number;
  hours: number;
  venue: Text;
};

/** What is needed to choose a program, without its long texts. */
export type ProgramSummary = Pick<Program, "id" | "category" | "title" | "start" | "days" | "venue">;

export const summarise = ({ id, category, title, start, days, venue }: Program): ProgramSummary => ({
  id, category, title, start, days, venue,
});

export function categoryOf(program: ProgramSummary) {
  const category = getCategory(program.category);
  if (!category) throw new Error(`Unknown category: ${program.category}`);
  return category;
}
