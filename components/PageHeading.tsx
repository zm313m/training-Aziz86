import { Breadcrumbs, type Crumb } from "./Breadcrumbs";

type Props = { title: string; crumbs: Crumb[]; crumbLabel: string; children?: React.ReactNode };

export function PageHeading({ title, crumbs, crumbLabel, children }: Props) {
  return (
    <div className="mb-8">
      <Breadcrumbs items={crumbs} label={crumbLabel} />
      <h1 className="mt-3 text-3xl font-bold sm:text-4xl">{title}</h1>
      {children && <div className="mt-3 max-w-2xl text-lg text-muted">{children}</div>}
    </div>
  );
}
