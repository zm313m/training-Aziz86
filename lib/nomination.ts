import type { Dictionary } from "./dictionary";
import { kuwaitDay } from "./i18n";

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

export const educationLevels = ["secondary", "diploma", "bachelor", "postgraduate"] as const;

/** Longest reason, for a nomination or a rejection */
export const maxReason = 600;

export type FieldName = (typeof requiredFields)[number] | "reason" | "consent" | "programs" | "password";
export type ErrorCode = keyof Dictionary["errors"];
export type FieldErrors = Partial<Record<FieldName, ErrorCode>>;
export type Employee = Record<(typeof requiredFields)[number], string>;

/** What an employee registers once on the home page */
export const savedFields = ["fullName", "civilId", "mobile", "education"] as const;
export type SavedEmployee = Pick<Employee, (typeof savedFields)[number]>;

export type Nomination = Employee & { reason: string };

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

export const cleanCivilId = (value: string) => latinDigits(value).replace(/\s/g, "");

const read = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === "string" ? value.trim() : "";
};

/** Checks the employee's own details, for the account and for a nomination. */
export function parseEmployee(form: FormData): { values: Employee; errors: FieldErrors } {
  const values = {} as Employee;
  const errors: FieldErrors = {};

  for (const name of requiredFields) {
    values[name] = read(form, name);
    if (!values[name]) errors[name] = "required";
    else if (values[name].length > 120) errors[name] = "tooLong";
  }
  values.civilId = cleanCivilId(values.civilId);
  values.mobile = latinDigits(values.mobile).replace(/[\s-]/g, "");

  if (!errors.civilId && !/^\d{12}$/.test(values.civilId)) errors.civilId = "civilId";
  if (!errors.hireDate && !isPastDay(values.hireDate)) errors.hireDate = "hireDate";
  if (!errors.mobile && !/^[24569]\d{7}$/.test(values.mobile)) errors.mobile = "mobile";
  if (!errors.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email)) errors.email = "email";
  if (!errors.education && !(educationLevels as readonly string[]).includes(values.education)) {
    errors.education = "required";
  }
  return { values, errors };
}

/** Checks only the details that are registered on the home page. */
export function parseSavedEmployee(form: FormData): { values: SavedEmployee; errors: FieldErrors } {
  const all = parseEmployee(form);
  const { fullName, civilId, mobile, education } = all.values;
  const errors: FieldErrors = {};
  for (const name of savedFields) if (all.errors[name]) errors[name] = all.errors[name];
  return { values: { fullName, civilId, mobile, education }, errors };
}

export function parsePassword(form: FormData): { value: string; error?: ErrorCode } {
  const value = String(form.get("password") ?? "");
  if (!value) return { value, error: "required" };
  return { value, error: value.length < 8 || value.length > 200 ? "password" : undefined };
}

export function parseNomination(form: FormData): { values: Nomination; program: string; errors: FieldErrors } {
  const { values, errors } = parseEmployee(form);
  const reason = read(form, "reason");
  if (reason.length > maxReason) errors.reason = "tooLong";

  const program = read(form, "program");
  // Only the shape is checked here. The database knows which programs exist.
  if (!/^\d{1,9}$/.test(program)) errors.programs = "programs";
  if (form.get("consent") !== "on") errors.consent = "consent";

  return { values: { ...values, reason }, program, errors };
}
