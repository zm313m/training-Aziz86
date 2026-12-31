import Link from "next/link";
import type { ProgramRequest } from "@/lib/admin-store";
import type { Dictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";

type Props = { people: ProgramRequest[]; title: string; lang: Lang; d: Dictionary };

/** The chosen participants. Each name opens the request. On a narrow screen the table scrolls sideways on its own. */
export function ParticipantTable({ people, title, lang, d }: Props) {
  const cell = "border border-line px-3 py-2";
  const columns = [d.fullName, d.civilId, d.jobTitle, d.entity, d.department, d.mobile];
  return (
    <div role="region" aria-label={title} tabIndex={0} className="overflow-x-auto print:overflow-visible">
      <table className="w-full min-w-3xl border-collapse text-start text-sm print:min-w-0">
        <caption className="mb-2 text-start text-lg font-bold">{title}</caption>
        <thead>
          <tr className="bg-mist">
            {["#", ...columns].map((name) => (
              <th key={name} scope="col" className="border border-line px-3 py-2 text-start font-bold">{name}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {people.map((p, i) => (
            <tr key={p.id} className="break-inside-avoid">
              <td className={cell}>{i + 1}</td>
              <th scope="row" className={`${cell} text-start font-semibold wrap-anywhere`}>
                <Link href={`/${lang}/admin/requests/${p.id}`} prefetch={false} className="text-gold-dark underline underline-offset-4 print:text-ink print:no-underline">
                  <bdi>{p.fullName}</bdi>
                </Link>
              </th>
              <td className={`${cell} whitespace-nowrap`}>{p.civilId}</td>
              {[p.jobTitle, p.entity, p.department].map((value, k) => <td key={k} className={`${cell} wrap-anywhere`}><bdi>{value}</bdi></td>)}
              <td className={`${cell} whitespace-nowrap`}>{p.mobile}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
