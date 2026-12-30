import { redirect } from "next/navigation";

/** The staff used to sign in here. Everyone now uses the same screen. */
export default async function OldAdminSignIn({ params }: { params: Promise<{ lang: string }> }) {
  redirect(`/${(await params).lang}/admin`);
}
