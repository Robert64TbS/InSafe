import Link from 'next/link';

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  const all = [{ label: 'Inicio', href: '/' }, ...items];
  return (
    <nav aria-label="Ruta de navegación" className="muted meta" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0 8px', marginBottom: 12 }}>
      {all.map((it, i) => (
        <span key={i} style={{ display: 'contents' }}>
          {i > 0 && <span aria-hidden>/</span>}
          {it.href ? (
            <Link href={it.href} className="link-muted tap-coarse">
              {it.label}
            </Link>
          ) : (
            <span aria-current="page">{it.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
