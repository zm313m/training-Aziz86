import { notFound } from "next/navigation";

// Sends any deeper unknown address to the site's own "not found" page.
export default function UnknownPage() {
  notFound();
}
