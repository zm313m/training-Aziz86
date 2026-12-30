"use client";

import { AccountForm } from "@/components/AccountForm";
import { LoginFields } from "@/components/LoginFields";
import { join } from "@/lib/account-actions";
import type { AdminTexts } from "@/lib/admin-texts";
import type { Dictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { openFresh } from "@/lib/open-fresh";
import { parseNewLogin } from "@/lib/profile";

type Props = { invite: string; lang: Lang; d: Dictionary; t: AdminTexts };

/** Someone who was invited chooses their email and password. */
export function JoinForm({ invite, lang, d, t }: Props) {
  return (
    <AccountForm
      check={(form) => parseNewLogin(form).errors}
      send={join.bind(null, invite)}
      onDone={() => openFresh(`/${lang}/admin`)}
      submit={t.join}
      d={d}
    >
      {(errors) => <LoginFields d={d} errors={errors} isNew />}
    </AccountForm>
  );
}
