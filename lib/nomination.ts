import type { Dictionary } from "./dictionary";

// Shared by the form (instant feedback) and the server (the check that counts).

export const requiredFields = [
  "fullName",
  "employeeNo",
  "jobTitle",
  "education",
  "entity",
  "department",
  "mobile",
  "email",
  "managerName",
  "managerTitle",
] as const;

export const educationLevels = ["secondary", "diploma", "bachelor", "postgraduate"] as const;

export type FieldName = (typeof requiredFields)[number] | "reason" | "consent";
export type ErrorCode = keyof Dictionary["errors"];
export type FieldErrors = Partial<Record<FieldName, ErrorCode>>;
export type Nomination = Record<Exclude<FieldName, "consent">, string>;

/** Turns Arabic-Indic and Persian digits into 0-9. */
const latinDigits = (value: string) =>
  value
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x6f0));

export function parseNomination(form: FormData): { values: Nomination; errors: FieldErrors } {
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

  values.employeeNo = latinDigits(values.employeeNo);
  values.mobile = latinDigits(values.mobile).replace(/[\s-]/g, "");

  if (!errors.employeeNo && !/^\d{3,8}$/.test(values.employeeNo)) errors.employeeNo = "employeeNo";
  if (!errors.mobile && !/^[24569]\d{7}$/.test(values.mobile)) errors.mobile = "mobile";
  if (!errors.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email)) errors.email = "email";
  if (!errors.education && !(educationLevels as readonly string[]).includes(values.education)) {
    errors.education = "required";
  }
  if (form.get("consent") !== "on") errors.consent = "consent";

  return { values, errors };
}
