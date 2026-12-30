import type { Dictionary } from "@/lib/dictionary";
import { Container } from "./Container";

export function SiteFooter({ d }: { d: Dictionary }) {
  return (
    <footer className="print:hidden mt-auto border-t border-line bg-mist text-sm text-muted">
      <Container className="flex flex-wrap justify-between gap-x-6 gap-y-1 py-5">
        <p>{d.season}</p>
        <p>{d.demo}</p>
      </Container>
    </footer>
  );
}
