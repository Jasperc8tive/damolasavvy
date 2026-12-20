import Link from "next/link";

export function Breadcrumbs({ trail }: { trail: { name: string; path: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-6">
      <ol className="ds-meta m-0 flex list-none flex-wrap items-center gap-x-2 p-0">
        {trail.map((t, i) => (
          <li key={t.path} className="flex items-center gap-2">
            {i > 0 ? <span aria-hidden="true">/</span> : null}
            {i === trail.length - 1 ? (
              <span aria-current="page">{t.name}</span>
            ) : (
              <Link href={t.path} className="ds-action-link">{t.name}</Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
