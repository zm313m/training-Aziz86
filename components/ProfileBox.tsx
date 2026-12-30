"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { saveProfile } from "@/lib/account-actions";
import type { Dictionary } from "@/lib/dictionary";
import { formatDate, type Lang } from "@/lib/i18n";
import { openFresh } from "@/lib/open-fresh";
import { parseProfile, type Profile } from "@/lib/profile";
import { AccountForm } from "./AccountForm";
import { DetailList } from "./DetailList";
import { ProfileFields } from "./ProfileFields";

type Props = { email: string; profile?: Profile; /** Where to go once a missing profile is filled in */ next: string; lang: Lang; d: Dictionary };

/** The details of the account, and the form that changes them. Without details yet, only the form. */
export function ProfileBox({ email, profile, next, lang, d }: Props) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);

  if (profile && !editing) {
    return (
      <>
        <DetailList
          items={[
            [d.fullName, profile.fullName],
            [d.email, email],
            [d.department, profile.department],
            [d.birthDate, formatDate(profile.birthDate, lang)],
            [d.phone, profile.phone],
          ]}
        />
        <button type="button" onClick={() => setEditing(true)} className="mt-4 min-h-11 font-semibold text-gold-dark underline underline-offset-4">
          {d.editDetails}
        </button>
      </>
    );
  }

  function onDone() {
    if (!profile) return openFresh(next);
    setEditing(false);
    router.refresh();
  }

  return (
    <AccountForm
      check={(form) => parseProfile(form).errors}
      send={saveProfile}
      onDone={onDone}
      onCancel={profile && (() => setEditing(false))}
      submit={d.saveDetails}
      d={d}
    >
      {(errors) => (
        <>
          <DetailList items={[[d.email, email]]} />
          <ProfileFields d={d} errors={errors} profile={profile} />
        </>
      )}
    </AccountForm>
  );
}
