import type { ProgramRequest } from "@/lib/admin-store";
import type { AdminTexts } from "@/lib/admin-texts";
import type { Dictionary } from "@/lib/dictionary";

type Props = { people: ProgramRequest[]; d: Dictionary; t: AdminTexts };

const cell = "border border-[#7d8484] px-2 py-2";

/** Names, entities and civil IDs in one list, with room to sign in during the first session and out in the second. */
export function AttendanceTable({ people, d, t }: Props) {
  return (
    <div role="region" aria-label={t.attendanceSheet} tabIndex={0} className="overflow-x-auto print:overflow-visible">
      <table className="w-full min-w-4xl table-fixed border-collapse text-start text-sm print:min-w-0">
        <colgroup>
          <col className="w-[5%]" /><col className="w-[25%]" /><col className="w-[20%]" /><col className="w-[14%]" />
          <col className="w-[18%]" /><col className="w-[18%]" />
        </colgroup>
        <thead className="bg-mist font-bold">
          <tr>
            <th scope="col" className={cell}>#</th>
            {[d.fullName, d.entity, d.civilId].map((name) => <th key={name} scope="col" className={`${cell} text-start`}>{name}</th>)}
            {t.signings.map(({ session, signature }) => (
              <th key={session} scope="col" className={cell}>
                <span className="block">{session}</span> <span className="block">{signature}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {people.map((p, i) => (
            <tr key={p.id} className="h-12 break-inside-avoid">
              <td className={`${cell} text-center`}>{i + 1}</td>
              <th scope="row" className={`${cell} text-start font-semibold wrap-anywhere`}><bdi>{p.fullName}</bdi></th>
              <td className={`${cell} wrap-anywhere`}><bdi>{p.entity}</bdi></td>
              <td className={`${cell} whitespace-nowrap`}>{p.civilId}</td>
              {t.signings.map(({ session }) => <td key={session} className={cell} />)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
