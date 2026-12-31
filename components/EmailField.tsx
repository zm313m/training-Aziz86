import type { Dictionary } from "@/lib/dictionary";
import type { AccountErrors } from "@/lib/profile";
import { FormField } from "./FormField";

/** The email of an account. */
export function EmailField({ d, errors }: { d: Dictionary; errors: AccountErrors }) {
  return (
    <FormField name="email" label={d.email} error={errors.email && d.errors[errors.email]}>
      {(control) => <input type="email" dir="ltr" autoComplete="username" maxLength={200} {...control} />}
    </FormField>
  );
}
