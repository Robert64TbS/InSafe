'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useMemo } from 'react';
import { TYPES } from '@/data/content';
import { useCarga } from '@/hooks/useDatos';
import { cargarDepartamento, cargarIndice, cargarTodo } from '@/lib/datos';
import { botonesPaginacion, filtrarLugares, hrefDirectorio, leerFiltros, paginar } from '@/lib/filtros';
import { hrefFicha, slugDepartamento } from '@/lib/ids';
import { AvisoDatos } from './AvisoDatos';
import { DirectoryFilters } from './DirectoryFilters';
import { EstadoCarga } from './EstadoCarga';
import { ArrowIcon, IconoTipo } from './Icons';

/**
 * Directorio filtrado en el navegador. Con un departamento elegido se descarga solo su archivo;
 * "Todo el Perú" descarga todos (con datos reales conviene un índice de búsqueda, ver README).
 */
export function Directorio() {
  const filtros = leerFiltros(useSearchParams());
  const { depto } = filtros;
  const [carga, reintentar] = useCarga(depto ? `d:${depto}` : 'todo', async () => {
    const indice = await cargarIndice();
    const existe = indice.departamentos.some((d) => d.nombre === depto);
    const lugares = !depto ? await cargarTodo() : existe ? await cargarDepartamento(slugDepartamento(depto)) : [];
    return { indice, lugares };
  });

  const resultados = useMemo(
    () => (carga.estado === 'listo' ? filtrarLugares(carga.datos.lugares, filtros) : []),
    // Los filtros salen de la URL: su forma en texto basta para saber si cambiaron.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [carga, filtros.q, filtros.depto, filtros.tipo, filtros.h24]
  );
  const pagina = paginar(resultados, filtros.pagina);
  const indice = carga.estado === 'listo' ? carga.datos.indice : null;
  const total = indice?.departamentos.reduce((s, d) => s + d.total, 0) ?? 0;

  return (
    <>
      <div className="fila-entre" style={{ marginBottom: 28 }}>
        <h1 className="h-page">Directorio nacional</h1>
        {indice && <span className="muted meta">{`${total} instituciones en ${indice.departamentos.length} departamentos`}</span>}
      </div>

      <DirectoryFilters initial={filtros} departamentos={indice?.departamentos.map((d) => d.nombre) ?? []} />

      <AvisoDatos donde="directorio" />

      {carga.estado !== 'listo' ? (
        <div className="regla-arriba">
          <EstadoCarga estado={carga.estado} tipoError={carga.estado === 'error' ? carga.tipo : undefined} onReintentar={reintentar} que="el directorio" filas={6} />
        </div>
      ) : (
        <>
          <div className="muted meta" role="status" style={{ marginBottom: 8 }}>
            {resultados.length ? `Mostrando ${pagina.desde}–${pagina.hasta} de ${resultados.length} resultados` : '0 resultados'}
          </div>
          <div className="regla-arriba">
            {pagina.filas.map((r) => (
              <Link key={r.id} href={hrefFicha(r.id)} prefetch={false} className="hover-neutral" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px 24px', padding: '16px 4px', borderBottom: 'var(--borde)', textDecoration: 'none', color: 'var(--color-text)' }}>
                <span style={{ flex: '3 1 280px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <span style={{ fontWeight: 700, fontSize: 17, lineHeight: 1.25, overflowWrap: 'anywhere' }}>{r.name}</span>
                  <span className="muted meta">{r.address}</span>
                </span>
                <span style={{ flex: '1 1 140px', fontSize: 'var(--text-meta)' }}>{`${r.city}, ${r.dept}`}</span>
                <span style={{ flex: '1 1 120px', display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  <span className="chip chip-tipo">
                    <IconoTipo tipo={r.type} />
                    {TYPES[r.type]}
                  </span>
                  {r.open24 && <span className="chip-red">24 h</span>}
                </span>
                {r.phone ? (
                  <span style={{ flex: '1 1 130px', fontSize: 'var(--text-meta)', fontWeight: 700 }}>{r.phone}</span>
                ) : (
                  <span className="muted meta sin-telefono-fila">Sin teléfono registrado</span>
                )}
                <ArrowIcon />
              </Link>
            ))}
            {resultados.length === 0 && (
              <EstadoCarga
                estado="vacio"
                que="el directorio"
                vacio={
                  <>
                    <p className="estado-titulo">No encontramos instituciones con esos filtros.</p>
                    <p className="muted prose">Prueba con menos palabras, quita el filtro de departamento o tipo, o desmarca «Solo 24 horas».</p>
                    <Link href="/directorio" className="b b-md b-line">Ver todo el directorio</Link>
                  </>
                }
              />
            )}
          </div>
          {pagina.total > 1 && (
            <nav aria-label="Paginación" className="segmentos" style={{ marginTop: 24 }}>
              {botonesPaginacion(pagina.actual, pagina.total).map((b, i) => {
                if (b.pagina === undefined) {
                  return (
                    <span key={i} aria-hidden className="segmento segmento-inactivo">
                      {b.texto}
                    </span>
                  );
                }
                const on = b.pagina === pagina.actual && b.texto !== '←' && b.texto !== '→';
                return (
                  <Link
                    key={i}
                    href={hrefDirectorio({ ...filtros, pagina: b.pagina + 1 })}
                    aria-current={on ? 'page' : undefined}
                    aria-label={b.texto === '←' ? 'Página anterior' : b.texto === '→' ? 'Página siguiente' : `Página ${b.texto}`}
                    className="segmento"
                  >
                    {b.texto}
                  </Link>
                );
              })}
            </nav>
          )}
        </>
      )}
    </>
  );
}
