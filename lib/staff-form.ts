import type { Role } from "./access";
import { roles } from "./access";
import type { AdminTexts } from "./admin-texts";
import { categories } from "./categories";

// Shared by the form (instant feedback) and the server (the check that counts).

export type StaffErrors = Partial<Record<"name" | "role" | "categories", keyof AdminTexts["errors"]>>;
export type StaffValues = { name: string; role: Role; categories: string[]; canEditPrograms: boolean };

export function parseStaff(form: FormData): { values: StaffValues; errors: StaffErrors } {
  const errors: StaffErrors = {};
  const name = String(form.get("name") ?? "").trim();
  if (!name) errors.name = "required";
  else if (name.length > 120) errors.name = "tooLong";

  const role = roles.find((r) => r === form.get("role"));
  if (!role) errors.role = "required";

  // Only a section head has these limits.
  const isHead = role === "head";
  const wanted = form.getAll("categories");
  const chosen = isHead ? categories.map((c) => c.id).filter((id) => wanted.includes(id)) : [];
  if (isHead && chosen.length === 0) errors.categories = "categories";
  return {
    values: { name, role: role ?? "employee", categories: chosen, canEditPrograms: isHead && form.get("canEdit") === "on" },
    errors,
  };
}
