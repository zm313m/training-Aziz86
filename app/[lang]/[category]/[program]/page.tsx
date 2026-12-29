import { notFound, redirect } from "next/navigation";
import { getCategory } from "@/lib/categories";
import { isLang } from "@/lib/i18n";

type Props = { params: Promise<{ lang: string; category: string }> };

/** Programs used to have their own page. Older links now open the category that lists them. */
export default async function OldProgramPage({ params }: Props) {
  const { lang, category } = await params;
  if (!isLang(lang) || !getCategory(category)) notFound();
  redirect(`/${lang}/${category}`);
}
