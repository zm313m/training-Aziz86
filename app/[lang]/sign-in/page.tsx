import { redirect } from "next/navigation";

/** Signing in used to have a screen of its own. It is now on the home page. */
export default async function OldSignIn({ params }: { params: Promise<{ lang: string }> }) {
  redirect(`/${(await params).lang}`);
}
