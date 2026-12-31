import Link from "next/link";
import { CopyLink } from "@/components/CopyLink";
import { isLeader } from "@/lib/access";
import type { AdminTexts } from "@/lib/admin-texts";
import { getCategory } from "@/lib/categories";
import type { Dictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import type { StaffDetails } from "@/lib/staff-store";
import { StaffButton } from "./StaffButton";

type Props = { member: StaffDetails; isMe: boolean; lang: Lang; d: Dictionary; t: AdminTexts };

const linkClass = "inline-flex min-h-11 items-center font-semibold text-gold-dark underline underline-offset-4";

/** One staff member: role, how much they have, and what an admin can do about them. */
export function StaffCard({ member: m, isMe, lang, d, t }: Props) {
  const root = `/${lang}/admin`;
  return (
    <article className="rounded-lg border border-line bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-3">
        <div className="min-w-0">
          <h2 className="text-xl font-bold wrap-anywhere">
            <bdi>{m.name}</bdi> {isMe && <span className="text-base font-normal text-muted">({t.you})</span>}
          </h2>
          <p className="text-muted">
            {t.roles[m.role]}
            {isLeader(m.role) && `: ${m.categories.map((id) => getCategory(id)?.title[lang]).join(lang === "ar" ? "، " : ", ")}`}
          </p>
          {m.profile && (
            <p className="text-sm text-muted wrap-anywhere">
              {[m.profile.department, `${d.phone}: ${m.profile.phone}`, m.profile.civil_id && `${d.civilId}: ${m.profile.civil_id}`].filter(Boolean).join(" | ")}
            </p>
          )}
          {m.email && <p className="text-sm text-muted wrap-anywhere"><bdi>{m.email}</bdi></p>}
          {!m.active && <p className="mt-1 font-bold text-danger">{t.stopped}</p>}
        </div>
        <dl className="flex gap-8">
          {[[d.programs, m.programs], [t.waiting, m.waiting]].map(([label, count]) => (
            <div key={label} className="flex flex-col-reverse justify-end">
              <dt className="text-sm text-muted">{label}</dt>
              <dd className="text-2xl font-bold">{count}</dd>
            </div>
          ))}
        </dl>
      </div>
      {!m.joined && m.active && (
        <div className="mt-4 rounded-md bg-mist p-4">
          {m.invite ? (
            <>
              <CopyLink id={`invite-${m.id}`} label={t.inviteLink} path={`${root}/join/${m.invite}`} d={d} />
              <p className="text-sm text-muted">{t.inviteText}</p>
            </>
          ) : (
            <p className="font-semibold">{t.inviteOver}</p>
          )}
          <StaffButton id={m.id} action="newInvite" t={t} />
        </div>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-x-6 border-t border-line pt-2">
        <Link href={`${root}/staff/${m.id}`} prefetch={false} aria-label={`${t.edit}: ${m.name}`} className={linkClass}>{t.edit}</Link>
        {m.programs > 0 && <Link href={`${root}/distribution?staff=${m.id}`} prefetch={false} className={linkClass}>{t.moveAll}</Link>}
        {!isMe && <StaffButton key={String(m.active)} id={m.id} action={m.active ? "stop" : "resume"} t={t} />}
      </div>
    </article>
  );
}
