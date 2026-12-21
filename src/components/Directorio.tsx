'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Fragment, useMemo } from 'react';
import { useCarga } from '@/hooks/useDatos';
import { cargarDepartamento, cargarIndice, cargarTodo } from '@/lib/datos';
import { botonesPaginacion, filtrarLugares, hrefDirectorio, leerFiltros, paginar } from '@/lib/filtros';
import { textoUbicacion } from '@/lib/detail';
import { fmt, hav, miles, telOf } from '@/lib/format';
import { hrefFicha, slugDepartamento } from '@/lib/ids';
import { AvisoDatos } from './AvisoDatos';
import { DirectoryFilters } from './DirectoryFilters';
import { EstadoCarga } from './EstadoCarga';
import { EtiquetaTipo } from './EtiquetaTipo';
import { ArrowIcon, PhoneIcon } from './Icons';
import { esUbicacionReal, useLocation } from './LocationProvider';

/**
 * Directorio filtrado en el navegador. Con un departamento elegido se descarga solo su archivo;
 * "Todo el Perú" descarga todos (con datos reales conviene un índice de búsqueda, ver docs/datos.md).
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

  // Si ya compartiste tu ubicación en esta visita, lo más cercano va primero. El directorio no la pide:
  // sirve para buscar cualquier lugar del país.
  const { pos, status } = useLocation();
  const desde = esUbicacionReal(status) ? pos : null;
  const resultados = useMemo(
    () => {
      if (carga.estado !== 'listo') return [];
      const filtrados = filtrarLugares(carga.datos.lugares, filtros).map((p) => ({ ...p, d: desde ? hav(desde, p) : null }));
      return desde ? filtrados.sort((a, b) => (a.d ?? 0) - (b.d ?? 0)) : filtrados;
    },
    // Los filtros salen de la URL: su forma en texto basta para saber si cambiaron.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [carga, filtros.q, filtros.depto, filtros.tipo, filtros.h24, desde?.lat, desde?.lon]
  );
  const pagina = paginar(resultados, filtros.pagina);
  const indice = carga.estado === 'listo' ? carga.datos.indice : null;
  const total = indice?.departamentos.reduce((s, d) => s + d.total, 0) ?? 0;

  return (
    <>
      <div className="fila-entre dir-cabeza">
        <h1 className="h-page">Directorio nacional</h1>
        {indice && <span className="muted meta">{`${miles(total)} lugares en ${indice.departamentos.length} departamentos`}</span>}
      </div>

      <DirectoryFilters initial={filtros} departamentos={indice?.departamentos.map((d) => d.nombre) ?? []} />

      <AvisoDatos donde="directorio" />

      {carga.estado !== 'listo' ? (
        <div className="regla-arriba">
          <EstadoCarga estado={carga.estado} tipoError={carga.estado === 'error' ? carga.tipo : undefined} onReintentar={reintentar} que="el directorio" filas={6} />
        </div>
      ) : (
        <>
          <div className="muted meta dir-resumen" role="status">
            {resultados.length === 0
              ? 'Ningún resultado'
              : resultados.length === 1
                ? '1 resultado'
                : `${miles(pagina.desde)}–${miles(pagina.hasta)} de ${miles(resultados.length)} resultados${desde ? ', del más cercano al más lejano' : ''}`}
          </div>
          <div className="regla-arriba">
            {pagina.filas.map((r) => (
              // Toda la fila abre la ficha (enlace estirado), menos el teléfono, que es su propio enlace:
              // un <a> dentro de otro no es válido y en móvil el número tiene que poder marcarse directo.
              <div key={r.id} className="dir-fila hover-neutral">
                <span className="dir-fila-nombre">
                  <Link href={hrefFicha(r.id)} prefetch={false} className="dir-fila-enlace">
                    {r.name}
                  </Link>
                  <span className="muted meta">{r.address}</span>
                </span>
                <span className="dir-fila-lugar">
                  {textoUbicacion(r)}
                  {r.d !== null && <span className="muted">{` · a ${fmt(r.d)}`}</span>}
                </span>
                <span className="dir-fila-chips">
                  <EtiquetaTipo tipo={r.type} />
                  {r.open24 && <span className="chip-red">24 h</span>}
                </span>
                {r.phone ? (
                  <a href={telOf(r.phone)} className="b b-sm b-line dir-fila-tel">
                    <PhoneIcon size={14} />
                    <span>{r.phone}</span>
                    <span className="sr-only">{`, llamar a ${r.name}`}</span>
                  </a>
                ) : (
                  <span className="muted meta sin-telefono-fila">Sin teléfono registrado</span>
                )}
                <ArrowIcon aria-hidden className="dir-fila-flecha" />
              </div>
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
            <nav aria-label="Paginación" className="segmentos dir-paginas">
              {botonesPaginacion(pagina.actual, pagina.total).map((b, i) => {
                const esFlecha = b.texto === '←' || b.texto === '→';
                const on = b.pagina === pagina.actual && !esFlecha;
                // En móvil los números no caben en una fila: se ocultan y queda "← 1,200 de 1,382 →".
                const clase = esFlecha ? 'segmento' : 'segmento pagina-numero';
                return (
                  <Fragment key={i}>
                    {b.texto === '→' && (
                      <span className="segmento pagina-resumen">
                        <span>
                          <span className="sr-only">Página </span>
                          {`${miles(pagina.actual + 1)} de ${miles(pagina.total)}`}
                        </span>
                      </span>
                    )}
                    {b.pagina === undefined ? (
                      <span aria-hidden className={`${clase} segmento-inactivo`}>
                        {b.texto}
                      </span>
                    ) : (
                      <Link
                        href={hrefDirectorio({ ...filtros, pagina: b.pagina + 1 })}
                        aria-current={on ? 'page' : undefined}
                        aria-label={b.texto === '←' ? 'Página anterior' : b.texto === '→' ? 'Página siguiente' : `Página ${b.texto}`}
                        className={clase}
                      >
                        {b.texto}
                      </Link>
                    )}
                  </Fragment>
                );
              })}
            </nav>
          )}
        </>
      )}
    </>
  );
}
