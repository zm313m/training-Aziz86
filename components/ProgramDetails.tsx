import type { Dictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { categoryOf, type Program } from "@/lib/programs";
import { ChooseButton } from "./ChooseButton";
import { ObjectiveList } from "./ObjectiveList";
import { ProgramFacts } from "./ProgramFacts";

/** One program with all of its details and the button to choose it. */
export function ProgramDetails({ program, lang, d }: { program: Program; lang: Lang; d: Dictionary }) {
  const { color } = categoryOf(program);
  const titleId = `program-${program.id}`;
  const title = program.title[lang];

  return (
    <article
      aria-labelledby={titleId}
      className="grid gap-6 rounded-lg border border-line border-t-4 bg-white p-5 shadow-sm sm:p-6 lg:grid-cols-[1fr_17rem] lg:gap-10"
      style={{ borderTopColor: color }}
    >
      <div>
        <h3 id={titleId} className="text-2xl font-bold">{title}</h3>
        <h4 className="mt-4 font-bold text-gold-dark">{d.goal}</h4>
        <p className="mt-1">{program.goal[lang]}</p>
        <h4 className="mt-5 font-bold text-gold-dark">{d.objectives}</h4>
        <p className="mt-1 text-muted">{d.objectivesIntro}</p>
        <ObjectiveList items={program.objectives[lang]} color={color} />
      </div>
      <div className="flex flex-col gap-6 self-start rounded-lg bg-mist p-5">
        <ProgramFacts program={program} lang={lang} d={d} />
        <ChooseButton id={program.id} title={title} lang={lang} d={d} />
      </div>
    </article>
  );
}
