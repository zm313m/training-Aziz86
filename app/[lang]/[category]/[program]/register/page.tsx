import { redirect } from "next/navigation";

type Props = { params: Promise<{ lang: string; category: string }> };

/** The form used to be here. Older links now open the category, where the program can be chosen. */
export default async function OldRegisterPage({ params }: Props) {
  const { lang, category } = await params;
  redirect(`/${lang}/${category}`);
}
