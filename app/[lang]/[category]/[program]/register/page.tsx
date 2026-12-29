import { redirect } from "next/navigation";

type Props = { params: Promise<{ lang: string; category: string; program: string }> };

/** The form used to be here. Older links now open the program, where it can be chosen. */
export default async function OldRegisterPage({ params }: Props) {
  const { lang, category, program } = await params;
  redirect(`/${lang}/${category}/${program}`);
}
