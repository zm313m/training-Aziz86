import { ChoiceLinks } from "./ChoiceLinks";

type Props = { /** Address of the page without a choice */ path: string; entities: string[]; chosen?: string; label: string; all: string };

/** Shows every entity together or only one of them. */
export function EntityChoice({ path, entities, chosen, label, all }: Props) {
  return (
    <div>
      <p className="mb-2 font-semibold">{label}</p>
      <ChoiceLinks
        label={label}
        choices={[undefined, ...entities].map((entity) => ({
          href: entity ? `${path}?${new URLSearchParams({ entity })}` : path,
          label: entity ?? all,
          chosen: entity === chosen,
        }))}
      />
    </div>
  );
}
