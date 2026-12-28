import type { Dictionary } from "./dictionary";
import { kuwaitDay } from "./i18n";
import { findProgram } from "./programs";

// Shared by the form (instant feedback) and the server (the check that counts).

export const requiredFields = [
  "fullName",
  "civilId",
  "hireDate",
  "jobTitle",
  "education",
  "entity",
  "department",
  "mobile",
  "email",
] as const;

/** The most programs one participant may request in the season. */
export const maxPrograms = 3;

export const educationLevels = ["secondary", "diploma", "bachelor", "postgraduate"] as const;

export type FieldName = (typeof requiredFields)[number] | "reason" | "consent" | "programs";
export type ErrorCode = keyof Dictionary["errors"];
export type FieldErrors = Partial<Record<FieldName, ErrorCode>>;
export type Nomination = Record<Exclude<FieldName, "consent" | "programs">, string>;

/** Turns Arabic-Indic and Persian digits into 0-9. */
const latinDigits = (value: string) =>
  value
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x6f0));

/** True for a real YYYY-MM-DD day from 1950 up to today. */
export function isPastDay(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const day = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(day.getTime()) && day.toISOString().startsWith(value) && value >= "1950-01-01" && value <= kuwaitDay();
}

export function parseNomination(form: FormData): {
  values: Nomination;
  programs: string[];
  errors: FieldErrors;
} {
  const read = (name: string) => {
    const value = form.get(name);
    return typeof value === "string" ? value.trim() : "";
  };

  const values = { reason: read("reason") } as Nomination;
  const errors: FieldErrors = {};

  for (const name of requiredFields) {
    values[name] = read(name);
    if (!values[name]) errors[name] = "required";
    else if (values[name].length > 120) errors[name] = "tooLong";
  }
  if (values.reason.length > 600) errors.reason = "tooLong";

  values.civilId = latinDigits(values.civilId).replace(/\s/g, "");
  values.mobile = latinDigits(values.mobile).replace(/[\s-]/g, "");

  if (!errors.civilId && !/^\d{12}$/.test(values.civilId)) errors.civilId = "civilId";
  if (!errors.hireDate && !isPastDay(values.hireDate)) errors.hireDate = "hireDate";
  if (!errors.mobile && !/^[24569]\d{7}$/.test(values.mobile)) errors.mobile = "mobile";
  if (!errors.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email)) errors.email = "email";
  if (!errors.education && !(educationLevels as readonly string[]).includes(values.education)) {
    errors.education = "required";
  }
  const programs = [...new Set(form.getAll("program").filter((key) => typeof key === "string"))];
  if (programs.length === 0 || !programs.every(findProgram)) errors.programs = "programs";
  else if (programs.length > maxPrograms) errors.programs = "programsLimit";

  if (form.get("consent") !== "on") errors.consent = "consent";

  return { values, programs, errors };
}
