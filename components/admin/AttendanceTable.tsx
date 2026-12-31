import type { ProgramRequest } from "@/lib/admin-store";
import type { AdminTexts } from "@/lib/admin-texts";
import type { Dictionary } from "@/lib/dictionary";

type Props = { people: ProgramRequest[]; d: Dictionary; t: AdminTexts };

const cell = "border border-[#7d8484] px-2 py-2";

/** Names, entities and civil IDs in one list, with room to sign on arriving and leaving in both sessions. */
export function AttendanceTable({ people, d, t }: Props) {
  return (
    <div role="region" aria-label={t.attendanceSheet} tabIndex={0} className="overflow-x-auto print:overflow-visible">
      <table className="w-full min-w-4xl table-fixed border-collapse text-start text-sm print:min-w-0">
        <colgroup>
          <col className="w-[4%]" /><col className="w-[20%]" /><col className="w-[16%]" /><col className="w-[12%]" />
          <col className="w-[12%]" /><col className="w-[12%]" /><col className="w-[12%]" /><col className="w-[12%]" />
        </colgroup>
        <thead className="bg-mist font-bold">
          <tr>
            <th rowSpan={2} scope="col" className={cell}>#</th>
            <th rowSpan={2} scope="col" className={`${cell} text-start`}>{d.fullName}</th>
            <th rowSpan={2} scope="col" className={`${cell} text-start`}>{d.entity}</th>
            <th rowSpan={2} scope="col" className={`${cell} text-start`}>{d.civilId}</th>
            {t.sessions.map((name) => <th key={name} colSpan={2} scope="colgroup" className={cell}>{name}</th>)}
          </tr>
          <tr>
            {t.sessions.flatMap((name) => t.signings.map((signing) => (
              <th key={name + signing} scope="col" className={cell}>{signing}</th>
            )))}
          </tr>
        </thead>
        <tbody>
          {people.map((p, i) => (
            <tr key={p.id} className="h-12 break-inside-avoid">
              <td className={`${cell} text-center`}>{i + 1}</td>
              <th scope="row" className={`${cell} text-start font-semibold wrap-anywhere`}><bdi>{p.fullName}</bdi></th>
              <td className={`${cell} wrap-anywhere`}><bdi>{p.entity}</bdi></td>
              <td className={`${cell} whitespace-nowrap`}>{p.civilId}</td>
              <td className={cell} /><td className={cell} /><td className={cell} /><td className={cell} />
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
