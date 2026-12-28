import Link from "next/link";
import { Container } from "@/components/Container";

// This page cannot know the language, so it shows both.
export default function NotFound() {
  return (
    <Container className="space-y-8 py-16">
      <div lang="ar" dir="rtl">
        <h1 className="text-2xl font-bold">الصفحة غير موجودة</h1>
        <Link href="/ar" className="inline-block py-2 text-gold-dark underline">العودة إلى الرئيسية</Link>
      </div>
      <div lang="en" dir="ltr">
        <h2 className="text-2xl font-bold">Page not found</h2>
        <Link href="/en" className="inline-block py-2 text-gold-dark underline">Back to home</Link>
      </div>
    </Container>
  );
}
