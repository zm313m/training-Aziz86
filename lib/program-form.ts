import { getCategory } from "./categories";
import type { AdminTexts } from "./admin-texts";
import { latinDigits } from "./nomination";

// Shared by the form (instant feedback) and the server (the check that counts).

const limits = {
  title_ar: 160, title_en: 160, goal_ar: 600, goal_en: 600, venue_ar: 120, venue_en: 120,
  objectives_ar: 3000, objectives_en: 3000,
} as const;

export type TextField = keyof typeof limits;
export type ProgramField = TextField | "category" | "start_date" | "days" | "hours";
export type ProgramErrors = Partial<Record<ProgramField, keyof AdminTexts["errors"]>>;

const lines = (text: string) => text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);

function isDay(value: string) {
  if (!/^20\d{2}-\d{2}-\d{2}$/.test(value)) return false;
  const day = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(day.getTime()) && day.toISOString().startsWith(value);
}

/** Checks a program and gives it as a row for the database. */
export function parseProgram(form: FormData) {
  const errors: ProgramErrors = {};
  const read = (name: ProgramField) => {
    const value = form.get(name);
    const text = typeof value === "string" ? value.trim() : "";
    if (!text) errors[name] = "required";
    return text;
  };
  const text = (name: TextField) => {
    const value = read(name);
    if (value.length > limits[name]) errors[name] = "tooLong";
    return value;
  };
  const number = (name: "days" | "hours", most: number) => {
    const value = latinDigits(read(name));
    if (value && !(/^\d{1,4}$/.test(value) && Number(value) > 0 && Number(value) <= most)) errors[name] = "number";
    return Number(value);
  };

  const row = {
    category: read("category"),
    start_date: read("start_date"),
    days: number("days", 365),
    hours: number("hours", 2000),
    title_ar: text("title_ar"),
    goal_ar: text("goal_ar"),
    objectives_ar: lines(text("objectives_ar")),
    venue_ar: text("venue_ar"),
    title_en: text("title_en"),
    goal_en: text("goal_en"),
    objectives_en: lines(text("objectives_en")),
    venue_en: text("venue_en"),
  };
  if (row.category && !getCategory(row.category)) errors.category = "required";
  if (row.start_date && !isDay(row.start_date)) errors.start_date = "date";
  return { row, errors };
}

export type ProgramValues = ReturnType<typeof parseProgram>["row"];
