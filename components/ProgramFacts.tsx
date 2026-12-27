import type { Dictionary } from "@/lib/dictionary";
import { formatDate, formatDays, formatHours, type Lang } from "@/lib/i18n";
import type { Program } from "@/lib/programs";

export function ProgramFacts({ program, lang, d }: { program: Program; lang: Lang; d: Dictionary }) {
  const facts = [
    [d.start, formatDate(program.start, lang)],
    [d.duration, formatDays(program.days, lang)],
    [d.hours, formatHours(program.hours, lang)],
    [d.venue, program.venue[lang]],
  ];
  return (
    <dl className="grid grid-cols-2 gap-4 lg:grid-cols-1">
      {facts.map(([term, value]) => (
        <div key={term}>
          <dt className="text-sm text-muted">{term}</dt>
          <dd className="font-semibold">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
