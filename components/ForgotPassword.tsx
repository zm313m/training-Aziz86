"use client";

import { useState } from "react";
import type { Dictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { parseEmail } from "@/lib/profile";
import { askReset } from "@/lib/reset-actions";
import { AccountForm } from "./AccountForm";
import { EmailField } from "./EmailField";

/** Asks for the link that is sent to the email of the account. */
export function ForgotPassword({ lang, d }: { lang: Lang; d: Dictionary }) {
  const [sent, setSent] = useState(false);

  return (
    <>
      <p role="status" className="mb-5 rounded-md border border-[#2f6b45] bg-[#eef6f0] px-4 py-3 font-semibold text-[#24543a] empty:hidden">
        {sent && d.resetSent}
      </p>
      <AccountForm check={(form) => parseEmail(form).errors} send={askReset.bind(null, lang)} onDone={() => setSent(true)} submit={sent ? d.sendLinkAgain : d.sendLink} d={d}>
        {(errors) => <EmailField d={d} errors={errors} />}
      </AccountForm>
    </>
  );
}
