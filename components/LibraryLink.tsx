import type { Dictionary } from "@/lib/dictionary";
import { buttonClass } from "./ButtonLink";

/** Points visitors to Open Library, an outside website. */
export function LibraryLink({ d }: { d: Dictionary }) {
  return (
    <section className="mt-12 flex flex-col gap-5 rounded-lg border-t-4 border-gold bg-mist p-5 sm:p-6 md:flex-row md:items-center md:justify-between">
      <div>
        <h2 className="text-2xl font-bold">{d.libraryTitle}</h2>
        <p className="mt-1 max-w-xl">{d.libraryText}</p>
      </div>
      <a href="https://openlibrary.org/" target="_blank" rel="noopener noreferrer" className={`${buttonClass} shrink-0`}>
        {d.libraryOpen}
        <span className="sr-only">({d.newTab})</span>
      </a>
    </section>
  );
}
