'use client';

import { FUENTES_DATOS, TYPES } from '@/data/content';
import { useCarga } from '@/hooks/useDatos';
import { cargarIndice } from '@/lib/datos';
import { miles } from '@/lib/format';
import { diaEnLima, fechaLegible, porcentaje } from '@/lib/resumenDatos';
import type { CifrasLugares, FuenteDato, PlaceType } from '@/lib/types';
import { EstadoCarga } from './EstadoCarga';
import { IconoTipo } from './Icons';

/** Orden de las fuentes en la página: primero las oficiales, después las de la comunidad y las propias. */
const ORDEN_FUENTES: FuenteDato[] = ['renipress', 'pnp', 'cgbvp', 'osm', 'registro', 'ejemplo'];

const conPorcentaje = (parte: number, total: number) => `${porcentaje(parte, total)} %`;

/** Cifras de /sobre-los-datos, leídas de indice.json: lo que se publicó en el último build, no un número escrito a mano. */
export function CifrasDatos() {
  const [carga, reintentar] = useCarga('indice', cargarIndice);
  if (carga.estado !== 'listo') {
    return <EstadoCarga estado={carga.estado} tipoError={carga.estado === 'error' ? carga.tipo : undefined} onReintentar={reintentar} que="las cifras de los datos" />;
  }
  const indice = carga.datos;
  const total = indice.departamentos.reduce((s, d) => s + d.total, 0);
  const tipos = (Object.keys(TYPES) as PlaceType[])
    .map((t) => [t, indice.resumenTipos?.[t]] as const)
    .filter((par): par is readonly [PlaceType, CifrasLugares] => !!par[1]);
  const fuentes = ORDEN_FUENTES.filter((f) => indice.resumenFuentes?.[f]);

  return (
    <>
      <section aria-labelledby="cifras-titulo" className="datos-bloque">
        <h2 id="cifras-titulo" className="h-section datos-subtitulo">
          En cifras
        </h2>
        <p className="prose datos-resumen">
          {`${miles(total)} lugares en ${indice.departamentos.length} departamentos. Datos generados el ${diaEnLima(indice.generado)}.`}
        </p>
        {tipos.length > 0 && (
          <table className="datos-tabla">
            <caption className="sr-only">Lugares publicados por tipo, cuántos tienen teléfono y cuántos atienden las 24 horas</caption>
            <thead>
              <tr>
                <th scope="col">Tipo</th>
                <th scope="col">Lugares</th>
                <th scope="col">Con teléfono</th>
                <th scope="col">24 horas</th>
              </tr>
            </thead>
            <tbody>
              {tipos.map(([t, c]) => (
                <tr key={t}>
                  <th scope="row">
                    <span className="datos-tipo">
                      <IconoTipo tipo={t} />
                      {TYPES[t]}
                    </span>
                  </th>
                  <td>{miles(c.total)}</td>
                  <td>{conPorcentaje(c.conTelefono, c.total)}</td>
                  <td>
                    {/* Ninguno con 24 horas suele querer decir que la fuente no publica el horario, no que cierren de noche. */}
                    {c.atiende24 > 0 ? (
                      miles(c.atiende24)
                    ) : (
                      <>
                        <span aria-hidden>—</span>
                        <span className="sr-only">Sin dato</span>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {tipos.some(([, c]) => c.atiende24 === 0) && (
          <p className="muted meta datos-nota">«—»: la fuente no dice qué lugares atienden las 24 horas. No quiere decir que cierren de noche.</p>
        )}
        {/* Índices anteriores no traen el resumen por tipo: se dice en vez de mostrar una tabla vacía. */}
        {tipos.length === 0 && <p className="muted prose">El detalle por tipo aparecerá en la próxima actualización de los datos.</p>}
      </section>

      {fuentes.length > 0 && (
        <section aria-labelledby="fuentes-titulo" className="datos-bloque">
          <h2 id="fuentes-titulo" className="h-section datos-subtitulo">
            De dónde vienen
          </h2>
          <ul className="lista-plana datos-fuentes">
            {fuentes.map((f) => {
              const info = FUENTES_DATOS[f];
              const c = indice.resumenFuentes?.[f];
              if (!c) return null;
              return (
                <li key={f} className="datos-fuente">
                  <h3 className="datos-fuente-nombre">{info.nombre}</h3>
                  {/* El cuerpo crece para llenar la tarjeta: las cifras y el enlace quedan abajo, alineados en la fila. */}
                  <div className="datos-fuente-cuerpo">
                    <p className="prose datos-fuente-texto">{info.aporta}</p>
                    {info.licencia && <p className="muted meta datos-fuente-licencia">{info.licencia}</p>}
                  </div>
                  <dl className="datos-fuente-cifras meta">
                    <div>
                      <dt className="muted">Lugares publicados</dt>
                      <dd>{miles(c.total)}</dd>
                    </div>
                    <div>
                      <dt className="muted">Con teléfono</dt>
                      <dd>{conPorcentaje(c.conTelefono, c.total)}</dd>
                    </div>
                    <div>
                      <dt className="muted">Datos al</dt>
                      <dd>{c.fecha ? fechaLegible(c.fecha) : 'Cada lugar tiene su fecha'}</dd>
                    </div>
                  </dl>
                  {info.enlace && (
                    <a href={info.enlace.href} target="_blank" rel="noopener noreferrer" className="tap-coarse meta">
                      {info.enlace.texto}
                      <span className="sr-only"> (se abre en otra pestaña)</span>
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </>
  );
}
