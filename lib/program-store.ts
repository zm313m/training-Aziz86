import { cache } from "react";
import { season, type Period, type Program } from "./programs";
import { readRows } from "./supabase";

/** A row of the "programs" table, as JSON. */
export type ProgramRow = {
  id: number;
  category: string;
  title_ar: string;
  title_en: string;
  goal_ar: string;
  goal_en: string;
  objectives_ar: string[];
  objectives_en: string[];
  start_date: string;
  days: number;
  period: Period;
  audience_ar: string;
  audience_en: string;
  staff_id: number | null;
};

export const toProgram = (row: ProgramRow): Program => ({
  id: row.id,
  category: row.category,
  title: { ar: row.title_ar, en: row.title_en },
  goal: { ar: row.goal_ar, en: row.goal_en },
  objectives: { ar: row.objectives_ar, en: row.objectives_en },
  start: row.start_date,
  days: row.days,
  period: row.period,
  for: { ar: row.audience_ar, en: row.audience_en },
  staffId: row.staff_id ?? undefined,
});

/** This season's programs, earliest first. Asked once per page. */
export const getPrograms = cache(async () => {
  const rows = await readRows<ProgramRow>("programs", { season: `eq.${season}`, order: "start_date,id" });
  return rows.map(toProgram);
});
