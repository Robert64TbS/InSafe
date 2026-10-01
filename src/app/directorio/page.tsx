import type { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { DirectoryFilters } from '@/components/DirectoryFilters';
import { ArrowIcon } from '@/components/Icons';
import { Notice } from '@/components/Notice';
import { Section } from '@/components/Section';
import { DEPTS, PAGE_SIZE, SHOW_DATA_NOTICE, TYPES } from '@/data/content';
import { DIRECTORY } from '@/lib/directory';
import { normalize } from '@/lib/format';
import type { PlaceType } from '@/lib/types';

export const metadata: Metadata = {
  title: 'Directorio nacional',
  description: 'Busca hospitales, clínicas, postas, bomberos, comisarías, farmacias y veterinarias por nombre, departamento y tipo en todo el Perú.'
};

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? '';

export default async function DirectorioPage({ searchParams }: PageProps<'/directorio'>) {
  const sp = await searchParams;
  const q = one(sp.q),
    depto = one(sp.depto),
    tipo = one(sp.tipo),
    h24 = one(sp.h24) === '1';
  const nq = normalize(q.trim());

  const all = DIRECTORY.filter(
    (p) =>
      (!depto || p.dept === depto) &&
      (!tipo || p.type === (tipo as PlaceType)) &&
      (!h24 || p.open24) &&
      (!nq || normalize(p.name + ' ' + p.address).includes(nq))
  );
  const pages = Math.max(1, Math.ceil(all.length / PAGE_SIZE));
  const cur = Math.min(Math.max(1, parseInt(one(sp.pagina), 10) || 1), pages) - 1;
  const rows = all.slice(cur * PAGE_SIZE, cur * PAGE_SIZE + PAGE_SIZE);

  const href = (page: number) => {
    const p = new URLSearchParams();
    if (q.trim()) p.set('q', q.trim());
    if (depto) p.set('depto', depto);
    if (tipo) p.set('tipo', tipo);
    if (h24) p.set('h24', '1');
    if (page > 0) p.set('pagina', String(page + 1));
    const s = p.toString();
    return s ? `/directorio?${s}` : '/directorio';
  };

  type Btn = { label: string; page?: number };
  const btns: Btn[] = [{ label: '←', page: cur > 0 ? cur - 1 : undefined }];
  for (let i = 0; i < pages; i++) {
    if (pages > 7 && i > 0 && i < pages - 1 && Math.abs(i - cur) > 1) {
      if (btns[btns.length - 1].label !== '…') btns.push({ label: '…' });
      continue;
    }
    btns.push({ label: String(i + 1), page: i });
  }
  btns.push({ label: '→', page: cur < pages - 1 ? cur + 1 : undefined });

  const cell = { minWidth: 44, minHeight: 44, padding: '0 12px', borderRight: '1px solid var(--color-divider)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 'var(--text-meta)' } as const;

  return (
    <Section>
      <Breadcrumbs items={[{ label: 'Directorio' }]} />
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: '12px 32px', marginBottom: 28 }}>
        <h1 className="h-page">Directorio nacional</h1>
        <span className="muted meta">{`${DIRECTORY.length} instituciones en ${DEPTS.length} departamentos`}</span>
      </div>

      <DirectoryFilters initial={{ q, depto, tipo, h24 }} />

      {SHOW_DATA_NOTICE && (
        <Notice style={{ marginBottom: 20 }}>
          Versión de prueba: estos datos son de ejemplo. La versión final se alimentará de RENIPRESS (SUSALUD), MINSA, CGBVP, PNP y de las solicitudes verificadas.
        </Notice>
      )}
      <div className="muted meta" role="status" style={{ marginBottom: 8 }}>
        {all.length ? `Mostrando ${cur * PAGE_SIZE + 1}–${cur * PAGE_SIZE + rows.length} de ${all.length} resultados` : '0 resultados'}
      </div>
      <div style={{ borderTop: '2px solid var(--color-text)' }}>
        {rows.map((r) => (
          <Link key={r.id} href={'/institucion/' + r.id} className="hover-neutral" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px 24px', padding: '16px 4px', borderBottom: '1px solid var(--color-divider)', textDecoration: 'none', color: 'var(--color-text)' }}>
            <span style={{ flex: '3 1 280px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={{ fontWeight: 800, fontSize: 17, lineHeight: 1.25, overflowWrap: 'anywhere' }}>{r.name}</span>
              <span className="muted meta">{r.address}</span>
            </span>
            <span style={{ flex: '1 1 140px', fontSize: 'var(--text-meta)' }}>{`${r.city}, ${r.dept}`}</span>
            <span style={{ flex: '1 1 120px', display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              <span className="chip">{TYPES[r.type]}</span>
              {r.open24 && <span className="chip-red">24 h</span>}
            </span>
            <span style={{ flex: '1 1 130px', fontSize: 'var(--text-meta)', fontWeight: 800 }}>{r.phone}</span>
            <ArrowIcon />
          </Link>
        ))}
        {all.length === 0 && (
          <div style={{ padding: '32px 0' }}>
            <p style={{ margin: '0 0 12px', fontSize: 'var(--text-body)', fontWeight: 800 }}>No encontramos instituciones con esos filtros.</p>
            <p className="muted prose" style={{ margin: '0 0 16px' }}>Prueba con menos palabras, quita el filtro de departamento o tipo, o desmarca «Solo 24 horas».</p>
            <Link href="/directorio" className="b b-md b-line">Ver todo el directorio</Link>
          </div>
        )}
      </div>
      {pages > 1 && (
        <nav aria-label="Paginación" style={{ display: 'flex', flexWrap: 'wrap', marginTop: 24, border: '1px solid var(--color-divider)', width: 'fit-content', maxWidth: '100%' }}>
          {btns.map((b, i) => {
            if (b.page === undefined) {
              return (
                <span key={i} aria-hidden style={{ ...cell, color: 'var(--color-neutral-600)', opacity: b.label === '…' ? 1 : 0.45 }}>
                  {b.label}
                </span>
              );
            }
            const on = b.page === cur && b.label !== '←' && b.label !== '→';
            return (
              <Link key={i} href={href(b.page)} aria-current={on ? 'page' : undefined} aria-label={b.label === '←' ? 'Página anterior' : b.label === '→' ? 'Página siguiente' : `Página ${b.label}`} className="hover-dim" style={{ ...cell, textDecoration: 'none', background: on ? 'var(--color-text)' : 'transparent', color: on ? 'var(--color-bg)' : 'var(--color-text)' }}>
                {b.label}
              </Link>
            );
          })}
        </nav>
      )}
    </Section>
  );
}
