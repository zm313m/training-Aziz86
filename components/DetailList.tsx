export function DetailList({ items }: { items: [term: string, value: string][] }) {
  return (
    <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2 print:grid-cols-3 print:gap-y-3">
      {items.map(([term, value]) => (
        <div key={term} className={value.length > 60 ? "col-span-full min-w-0" : "min-w-0"}>
          <dt className="text-sm text-muted">{term}</dt>
          <dd className="font-semibold wrap-anywhere whitespace-pre-line"><bdi>{value}</bdi></dd>
        </div>
      ))}
    </dl>
  );
}
