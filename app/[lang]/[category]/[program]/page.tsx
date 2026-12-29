import { notFound, redirect } from "next/navigation";
import { isLang } from "@/lib/i18n";
import { getProgram } from "@/lib/programs";

type Props = { params: Promise<{ lang: string; category: string; program: string }> };

/** Programs used to have their own page. Older links now open the program inside its category. */
export default async function OldProgramPage({ params }: Props) {
  const { lang, category, program } = await params;
  if (!isLang(lang) || !getProgram(category, program)) notFound();
  redirect(`/${lang}/${category}#${program}`);
}
