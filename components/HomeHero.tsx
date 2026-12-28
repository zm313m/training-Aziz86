import type { Dictionary } from "@/lib/dictionary";
import { Container } from "./Container";
import { HexPattern } from "./HexPattern";

/** Home page banner in the logo's colours. */
export function HomeHero({ d }: { d: Dictionary }) {
  return (
    <section className="border-b border-line bg-mist">
      <Container className="flex items-center justify-between gap-10 py-10 sm:py-12">
        <div>
          <h1 className="text-4xl font-bold sm:text-5xl">{d.siteTitle}</h1>
          <p className="mt-2 text-xl font-semibold text-gold-dark sm:text-2xl">{d.season}</p>
          <p className="mt-5 max-w-md text-lg">{d.heroText}</p>
        </div>
        <HexPattern className="hidden w-60 shrink-0 md:block" />
      </Container>
    </section>
  );
}
