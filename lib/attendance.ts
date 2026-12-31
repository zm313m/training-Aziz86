import type { ProgramRequest } from "./admin-store";

const { compare } = new Intl.Collator("ar");

/** Everyone in alphabetical order. Extra spaces in the name of an entity do not make another one. */
export const inOrder = (people: ProgramRequest[]) =>
  people
    .map((p) => ({ ...p, entity: p.entity.trim().replace(/\s+/g, " ") }))
    .sort((a, b) => compare(a.fullName, b.fullName));

/** The government entities they come from, each once. */
export const entitiesOf = (people: ProgramRequest[]) => [...new Set(people.map((p) => p.entity))].sort(compare);
