import { getCategory } from "./categories";
import type { Lang, Text } from "./i18n";

export const season = "2026-2027";

export const periods = ["morning", "evening"] as const;
export type Period = (typeof periods)[number];

/** Senior programs are normally held in the evening. */
export const usualPeriod = (category: string): Period => (category === "senior" ? "evening" : "morning");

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
  period: Period;
  /** The specialists or staff it is meant for */
  for: Text;
  /** Who looks after its requests, once it is given to someone */
  staffId?: number;
};

/** What is needed to choose a program, without its long texts. */
export type ProgramSummary = Pick<Program, "id" | "category" | "title" | "start" | "days" | "period">;

export const summarise = ({ id, category, title, start, days, period }: Program): ProgramSummary => ({
  id, category, title, start, days, period,
});

export function categoryOf(program: ProgramSummary) {
  const category = getCategory(program.category);
  if (!category) throw new Error(`Unknown category: ${program.category}`);
  return category;
}
