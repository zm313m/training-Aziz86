import { notFound } from "next/navigation";
import { looksAfter } from "./access";
import { requireStaff } from "./admin-session";
import { listProgramRequests } from "./admin-store";
import type { Lang } from "./i18n";
import { getPrograms } from "./program-store";

/** A program and its requests, for whoever looks after it. Others get "not found". */
export async function openProgram(lang: Lang, id: string) {
  const { token, access } = await requireStaff(lang);
  const program = (await getPrograms()).find((p) => String(p.id) === id);
  if (!program || !looksAfter(access, program)) notFound();
  return { program, people: await listProgramRequests(token, program.id) };
}
