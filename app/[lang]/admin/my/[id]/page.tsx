import { redirect } from "next/navigation";

/** Its earlier address. */
export default async function MovedPage({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const { lang, id } = await params;
  redirect(`/${lang}/requests/${id}`);
}
