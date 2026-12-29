import type { Dictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { programKey, type FoundProgram } from "@/lib/programs";
import { ChooseButton } from "./ChooseButton";
import { ObjectiveList } from "./ObjectiveList";
import { ProgramFacts } from "./ProgramFacts";

/** One program with all of its details and the button to choose it. */
export function ProgramDetails({ found, lang, d }: { found: FoundProgram; lang: Lang; d: Dictionary }) {
  const { category, program } = found;
  const title = program.title[lang];

  return (
    <article
      id={program.id}
      aria-labelledby={`${program.id}-title`}
      className="grid gap-6 rounded-lg border border-line border-t-4 bg-white p-5 shadow-sm sm:p-6 lg:grid-cols-[1fr_17rem] lg:gap-10"
      style={{ borderTopColor: category.color }}
    >
      <div>
        <h3 id={`${program.id}-title`} className="text-2xl font-bold">{title}</h3>
        <h4 className="mt-4 font-bold text-gold-dark">{d.goal}</h4>
        <p className="mt-1">{program.goal[lang]}</p>
        <h4 className="mt-5 font-bold text-gold-dark">{d.objectives}</h4>
        <p className="mt-1 text-muted">{d.objectivesIntro}</p>
        <ObjectiveList items={program.objectives.map((o) => o[lang])} color={category.color} />
      </div>
      <div className="flex flex-col gap-6 self-start rounded-lg bg-mist p-5">
        <ProgramFacts program={program} lang={lang} d={d} />
        <ChooseButton program={programKey(found)} title={title} d={d} />
      </div>
    </article>
  );
}
