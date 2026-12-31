"use client";

import type { Dictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { parseNewPassword } from "@/lib/profile";
import { chooseNewPassword } from "@/lib/reset-actions";
import type { Session } from "@/lib/session-cookies";
import { AccountForm } from "./AccountForm";
import { PasswordField } from "./PasswordField";

type Props = { /** What the link in the email held: a key, or a session */ link: string | Session; lang: Lang; d: Dictionary };

/** Asks for the new password and signs them in with it. */
export function NewPassword({ link, lang, d }: Props) {
  return (
    <AccountForm
      check={(form) => parseNewPassword(form).errors}
      send={chooseNewPassword.bind(null, link)}
      // A full load, in place of this page, so that its address does not stay in the history.
      onDone={() => window.location.replace(`/${lang}`)}
      submit={d.savePassword}
      d={d}
    >
      {(errors) => <PasswordField d={d} label={d.newPassword} isNew error={errors.password && d.errors[errors.password]} />}
    </AccountForm>
  );
}
