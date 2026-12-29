"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { buttonClass } from "@/components/ButtonLink";
import { FormField } from "@/components/FormField";
import { findRequests } from "@/lib/admin-actions";
import { noFilters, pageSize, statuses, type Filters, type RequestPage } from "@/lib/admin-filters";
import type { AdminTexts } from "@/lib/admin-texts";
import { categories } from "@/lib/categories";
import type { Dictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { RequestRow } from "./RequestRow";

type Props = { first: RequestPage; lang: Lang; d: Dictionary; t: AdminTexts };

const pageClass =
  "min-h-11 rounded-md border border-[#7d8484] bg-white px-4 font-semibold hover:bg-mist disabled:opacity-50 disabled:hover:bg-white";

/** The requests, with search, filters and pages. */
export function RequestList({ first, lang, d, t }: Props) {
  const router = useRouter();
  const [filters, setFilters] = useState(noFilters);
  const [found, setFound] = useState(first);
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();
  const pages = Math.max(1, Math.ceil(found.total / pageSize));

  function show(next: Filters) {
    if (pending) return;
    setMessage("");
    startTransition(async () => {
      const result = await findRequests(next).catch(() => "failed" as const);
      if (result === "signedOut") router.refresh();
      else if (result === "failed") setMessage(t.listFailed);
      else {
        setFilters(next);
        setFound(result);
      }
    });
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const read = (name: string) => String(form.get(name) ?? "");
    show({ search: read("search"), category: read("category"), status: read("status"), page: 1 });
  }

  return (
    <div>
      <form
        method="post"
        role="search"
        onSubmit={onSubmit}
        className="grid gap-4 rounded-lg bg-mist p-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_auto] lg:items-end"
      >
        <FormField name="search" label={t.search} hint={t.searchHint}>
          {(control) => <input type="search" autoComplete="off" maxLength={120} {...control} />}
        </FormField>
        <FormField name="category" label={t.category}>
          {(control) => (
            <select {...control}>
              <option value="">{t.all}</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.title[lang]}</option>)}
            </select>
          )}
        </FormField>
        <FormField name="status" label={t.status}>
          {(control) => (
            <select {...control}>
              <option value="">{t.all}</option>
              {statuses.map((s) => <option key={s} value={s}>{t[s]}</option>)}
            </select>
          )}
        </FormField>
        <button type="submit" disabled={pending} className={buttonClass}>{t.find}</button>
      </form>
      <p role="alert" className="mt-3 font-semibold text-danger empty:hidden">{message}</p>
      <p role="status" className="mt-4 mb-2 text-muted">{t.requestCount}: {found.total}</p>
      {found.rows.length > 0 ? (
        <ul aria-busy={pending} className={`divide-y divide-line rounded-lg border border-line bg-white ${pending ? "opacity-60" : ""}`}>
          {found.rows.map((request) => <RequestRow key={request.id} request={request} lang={lang} d={d} />)}
        </ul>
      ) : (
        <p className="rounded-lg border border-line p-6 text-center text-lg text-muted">{t.noRequests}</p>
      )}
      {pages > 1 && (
        <div className="mt-4 flex items-center justify-between gap-3">
          <button type="button" disabled={pending || filters.page <= 1} onClick={() => show({ ...filters, page: filters.page - 1 })} className={pageClass}>
            {t.previous}
          </button>
          <p>{t.page} {filters.page} {t.of} {pages}</p>
          <button type="button" disabled={pending || filters.page >= pages} onClick={() => show({ ...filters, page: filters.page + 1 })} className={pageClass}>
            {t.next}
          </button>
        </div>
      )}
    </div>
  );
}
