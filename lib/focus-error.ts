import type { FieldErrors } from "./nomination";

/** Moves to the first field that has a problem. */
export function focusFirstError(form: HTMLFormElement | null, errors: FieldErrors) {
  const first = Array.from(form?.elements ?? []).find(
    (el): el is HTMLInputElement => "name" in el && (el.name as string) in errors,
  );
  first?.focus();
}
