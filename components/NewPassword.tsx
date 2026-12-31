"use client";

import type { Dictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { openFresh } from "@/lib/open-fresh";
import { parseNewPassword } from "@/lib/profile";
import { chooseNewPassword } from "@/lib/reset-actions";
import { AccountForm } from "./AccountForm";
import { PasswordField } from "./PasswordField";

/** The new password. The link is used up only when this is sent, so mail programs that open links do not spoil it. */
export function NewPassword({ token, lang, d }: { token: string; lang: Lang; d: Dictionary }) {
  return (
    <AccountForm
      check={(form) => parseNewPassword(form).errors}
      send={chooseNewPassword.bind(null, token)}
      onDone={() => openFresh(`/${lang}`)}
      submit={d.savePassword}
      d={d}
    >
      {(errors) => <PasswordField d={d} label={d.newPassword} isNew error={errors.password && d.errors[errors.password]} />}
    </AccountForm>
  );
}
