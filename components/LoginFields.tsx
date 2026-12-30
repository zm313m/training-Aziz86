import type { Dictionary } from "@/lib/dictionary";
import type { AccountErrors } from "@/lib/profile";
import { FormField } from "./FormField";
import { PasswordField } from "./PasswordField";

type Props = { d: Dictionary; errors: AccountErrors; /** A password is being chosen */ isNew?: boolean };

/** Email and password. */
export function LoginFields({ d, errors, isNew }: Props) {
  return (
    <>
      <FormField name="email" label={d.email} error={errors.email && d.errors[errors.email]}>
        {(control) => <input type="email" dir="ltr" autoComplete="username" maxLength={200} {...control} />}
      </FormField>
      <PasswordField d={d} isNew={isNew} error={errors.password && d.errors[errors.password]} />
    </>
  );
}
