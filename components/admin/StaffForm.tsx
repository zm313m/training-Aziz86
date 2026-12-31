"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { buttonClass } from "@/components/ButtonLink";
import { FieldError, FormField } from "@/components/FormField";
import { isLeader, roles, type Role } from "@/lib/access";
import type { AdminTexts } from "@/lib/admin-texts";
import { categories } from "@/lib/categories";
import type { Dictionary } from "@/lib/dictionary";
import { focusFirstError } from "@/lib/focus-error";
import type { Lang } from "@/lib/i18n";
import { addAccount, saveStaff } from "@/lib/staff-actions";
import { parseStaff, type StaffErrors } from "@/lib/staff-form";
import type { FoundAccount, StaffDetails } from "@/lib/staff-store";

type Props = { member?: StaffDetails; /** Someone who has an account already, and gets a role */ account?: FoundAccount; isMe?: boolean; lang: Lang; d: Dictionary; t: AdminTexts };

/** Adds someone, or changes their name, role and permissions. */
export function StaffForm({ member, account, isMe, lang, d, t }: Props) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [role, setRole] = useState<Role>(member?.role ?? "employee");
  const [errors, setErrors] = useState<StaffErrors>({});
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();
  const list = `/${lang}/admin/staff`;
  const errorText = (name: keyof StaffErrors) => {
    const code = errors[name];
    return code && t.errors[code];
  };

  function showErrors(found: StaffErrors) {
    setErrors(found);
    setMessage(d.checkFields);
    focusFirstError(formRef.current, found);
  }

  function chooseAll() {
    formRef.current?.querySelectorAll<HTMLInputElement>("input[name=categories]").forEach((box) => { box.checked = true; });
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = new FormData(event.currentTarget);
    const found = parseStaff(form).errors;
    if (Object.keys(found).length > 0) return showErrors(found);
    setErrors({});
    setMessage("");
    startTransition(async () => {
      const sent = account ? addAccount(account.profile.civilId, account.email, form) : saveStaff(member && String(member.id), form);
      const result = await sent.catch(() => undefined);
      if (result?.status === "ok") router.push(`${list}?done=${member ? "saved" : account ? "given" : "added"}`);
      else if (result?.status === "invalid") showErrors(result.errors);
      else setMessage(t.failures[result?.reason ?? "failed"]);
    });
  }

  return (
    <form ref={formRef} method="post" onSubmit={onSubmit} noValidate className="space-y-8">
      {account ? (
        <input type="hidden" name="name" value={account.profile.fullName} />
      ) : (
        <FormField name="name" label={t.staffName} error={errorText("name")}>
          {(control) => <input type="text" autoComplete="off" maxLength={120} defaultValue={member?.name} {...control} />}
        </FormField>
      )}
      <fieldset>
        <legend className="mb-2 font-semibold">{t.role}</legend>
        <div className="space-y-3">
          {/* Nobody takes the admin role from themselves. */}
          {roles.filter((r) => !isMe || r === "admin").map((r) => (
            <label key={r} className="flex cursor-pointer gap-3 rounded-lg border border-line bg-white p-4 has-checked:border-gold-dark has-checked:bg-mist">
              <input type="radio" name="role" value={r} checked={role === r} onChange={() => setRole(r)} className="mt-1 size-5 shrink-0 accent-gold-dark" />
              <span>
                <span className="block font-bold">{t.roles[r]}</span>
                <span className="block text-muted">{t.roleTexts[r]}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      {isLeader(role) && (
        <fieldset aria-describedby={errors.categories && "categories-error"}>
          <legend className="mb-2 font-semibold">{t.headCategories}</legend>
          <div className="grid gap-x-6 sm:grid-cols-2">
            {categories.map((c) => (
              <label key={c.id} className="flex min-h-11 cursor-pointer items-center gap-3">
                <input type="checkbox" name="categories" value={c.id} defaultChecked={member?.categories.includes(c.id)} className="size-5 shrink-0 accent-gold-dark" />
                {c.title[lang]}
              </label>
            ))}
          </div>
          <button type="button" onClick={chooseAll} className="min-h-11 font-semibold text-gold-dark underline underline-offset-4">{t.chooseAll}</button>
          <FieldError name="categories" error={errorText("categories")} />
          <label className="mt-4 flex min-h-11 cursor-pointer items-center gap-3 border-t border-line pt-4 font-semibold">
            <input type="checkbox" name="canEdit" defaultChecked={member?.can_edit_programs} className="size-5 shrink-0 accent-gold-dark" />
            {t.allowEditing}
          </label>
        </fieldset>
      )}
      <div>
        <p role="alert" className="mb-3 font-semibold text-danger empty:hidden">{message}</p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <button type="submit" disabled={pending} className={buttonClass}>{pending ? t.saving : t.saveStaff}</button>
          <Link href={list} className="inline-flex min-h-12 items-center justify-center rounded-md px-6 font-semibold text-gold-dark underline-offset-4 hover:underline">
            {d.cancel}
          </Link>
        </div>
      </div>
    </form>
  );
}
