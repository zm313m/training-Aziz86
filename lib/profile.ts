import { cleanCivilId, cleanPhone, isCivilId, isEmail, isPastDay, isPhone, type ErrorCode } from "./nomination";

// Shared by the forms (instant feedback) and the server (the check that counts).

export type Profile = { fullName: string; civilId: string; department: string; birthDate: string; phone: string };
export type AccountField = keyof Profile | "email" | "password" | "code";
export type AccountErrors = Partial<Record<AccountField, ErrorCode>>;

const read = (form: FormData, name: AccountField) => String(form.get(name) ?? "").trim();

export function parseProfile(form: FormData): { values: Profile; errors: AccountErrors } {
  const errors: AccountErrors = {};
  const values: Profile = {
    fullName: read(form, "fullName"),
    civilId: cleanCivilId(read(form, "civilId")),
    department: read(form, "department"),
    birthDate: read(form, "birthDate"),
    phone: cleanPhone(read(form, "phone")),
  };
  for (const name of ["fullName", "civilId", "department", "birthDate", "phone"] as const) {
    if (!values[name]) errors[name] = "required";
    else if (values[name].length > 120) errors[name] = "tooLong";
  }
  if (!errors.civilId && !isCivilId(values.civilId)) errors.civilId = "civilId";
  if (!errors.birthDate && !isPastDay(values.birthDate, "1930-01-01")) errors.birthDate = "pastDate";
  if (!errors.phone && !isPhone(values.phone)) errors.phone = "mobile";
  return { values, errors };
}

export function parseEmail(form: FormData) {
  const errors: AccountErrors = {};
  const email = read(form, "email");
  if (!email) errors.email = "required";
  else if (email.length > 120) errors.email = "tooLong";
  else if (!isEmail(email)) errors.email = "email";
  return { email, errors };
}

/** The email and a new password, for making an account. */
export function parseNewLogin(form: FormData) {
  const { email, errors } = parseEmail(form);
  const password = String(form.get("password") ?? "");
  if (!password) errors.password = "required";
  else if (password.length < 8 || password.length > 200) errors.password = "password";
  return { email, password, errors };
}

/** The email, the code from an admin and the new password. Spaces, dashes and small letters in the code do not matter. */
export function parseReset(form: FormData) {
  const { email, password, errors } = parseNewLogin(form);
  const code = read(form, "code").replace(/[\s-]/g, "").toUpperCase();
  if (!code) errors.code = "required";
  else if (!/^[A-Z\d]{8}$/.test(code)) errors.code = "code";
  // The database keeps no more than 72 bytes of a password.
  if (!errors.password && new TextEncoder().encode(password).length > 72) errors.password = "tooLong";
  return { email, code, password, errors };
}

/** The email and password of an account that exists. Whether they are right is for the server to say. */
export function parseLogin(form: FormData) {
  const errors: AccountErrors = {};
  const email = read(form, "email");
  const password = String(form.get("password") ?? "");
  if (!email) errors.email = "required";
  if (!password) errors.password = "required";
  return { email, password, errors };
}

/** Where to go after signing in. Only pages of this site, so that a link cannot lead elsewhere. */
export const safeNext = (next: unknown, home: string) =>
  typeof next === "string" && /^\/(ar|en)(\/[\w-]+)*$/.test(next) ? next : home;
