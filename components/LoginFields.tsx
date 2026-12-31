import type { Dictionary } from "@/lib/dictionary";
import type { AccountErrors } from "@/lib/profile";
import { EmailField } from "./EmailField";
import { PasswordField } from "./PasswordField";

type Props = { d: Dictionary; errors: AccountErrors; /** A password is being chosen */ isNew?: boolean };

/** Email and password. */
export function LoginFields({ d, errors, isNew }: Props) {
  return (
    <>
      <EmailField d={d} errors={errors} />
      <PasswordField d={d} isNew={isNew} error={errors.password && d.errors[errors.password]} />
    </>
  );
}
