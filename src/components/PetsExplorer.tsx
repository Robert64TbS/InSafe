'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { TYPES } from '@/data/content';
import { useCercanos, useEnZona, useHayTipo } from '@/hooks/useDatos';
import { useIrAResultados } from '@/hooks/useIrAResultados';
import { RADIO_CERCA_KM, type Rectangulo } from '@/lib/celdas';
import { fmt, miles } from '@/lib/format';
import { LISTA_MAXIMA, partirLista, textoVerMas } from '@/lib/listaCercana';
import { TYPE_COLOR } from '@/lib/typeColors';
import { AvisoDatos } from './AvisoDatos';
import { EstadoCarga } from './EstadoCarga';
import { EstadoUbicacion } from './EstadoUbicacion';
import { LocateIcon } from './Icons';
import { esUbicacionReal, useAutoLocate, useLocation } from './LocationProvider';
import { LeyendaMapa } from './LeyendaMapa';
import { MapView, type MapMarker, type PuntoMapa } from './MapView';
import { PlaceRow } from './PlaceRow';

/** Búsqueda en Google Maps sin enviar la ubicación desde aquí: Maps usa la suya, si el usuario se la dio. */
export const BUSCAR_VETERINARIAS_MAPS = 'https://www.google.com/maps/search/veterinaria+24+horas';

/** Enlace a la búsqueda de veterinarias en Google Maps, para cuando no las tenemos registradas. */
export function BuscarVeterinariasMaps({ clase = 'b b-md b-line' }: { clase?: string }) {
  return (
    <a href={BUSCAR_VETERINARIAS_MAPS} target="_blank" rel="noopener noreferrer" className={clase}>
      Buscar veterinarias en Google Maps<span className="sr-only"> (se abre en otra pestaña)</span>
    </a>
  );
}

/** Titular con el estado de la ubicación. */
export function PetsHero() {
  const hayVets = useHayTipo('veterinaria');
  return (
    <div className="split mascotas-cabeza">
      <h1 className="h-hero">Emergencias para tu mascota</h1>
      <div>
        <p className="lead mascotas-lead">
          {hayVets === false ? 'Qué hacer mientras llegas al veterinario y dónde buscar uno abierto.' : 'Veterinarias cerca de ti, cuáles atienden las 24 horas y qué hacer mientras llegas.'}
        </p>
        {/* Botón oscuro: el rojo queda para llamar en una urgencia. */}
        {hayVets !== false && <EstadoUbicacion botonPrincipal="b-dark" />}
      </div>
    </div>
  );
}

/** Mapa y lista de veterinarias cercanas. */
export function VetsNearby() {
  const { pos, status } = useLocation();
  useAutoLocate();
  const real = esUbicacionReal(status);
  const hayVets = useHayTipo('veterinaria');
  const [sel, setSel] = useState<string | null>(null);
  const [verMas, setVerMas] = useState(false);
  // Zona del mapa elegida con "Buscar en esta zona", como en "Cerca de ti": vale solo para la ubicación
  // desde la que se eligió; si la ubicación cambia, se vuelve a buscar cerca de ti.
  const [zonaElegida, setZonaElegida] = useState<{ zona: Rectangulo; desde: string } | null>(null);
  const clavePos = `${pos.lat},${pos.lon}`;
  const zona = zonaElegida?.desde === clavePos ? zonaElegida.zona : null;
  const cerca = useCercanos();
  const enZona = useEnZona(zona);
  const [carga, reintentar] = zona ? enZona : cerca;
  const resultados = useIrAResultados(carga.estado === 'cargando');
  const donde = zona ? 'en esta zona del mapa' : `a menos de ${RADIO_CERCA_KM} km`;
  const cambiarZona = (z: Rectangulo | null) => {
    setZonaElegida(z && { zona: z, desde: clavePos });
    setSel(null);
    setVerMas(false);
  };
  const vets = useMemo(() => (carga.estado === 'listo' ? carga.datos.filter((p) => p.type === 'veterinaria') : []), [carga]);
  // Como en "Cerca de ti": solo las más cercanas van numeradas; el resto, como círculos en el mapa.
  const { numerados: enLista, puntos: fueraDeLista } = useMemo(() => partirLista(vets, verMas), [vets, verMas]);
  const markers = useMemo<MapMarker[]>(
    () =>
      enLista.map((p, i) => ({
        id: p.id,
        n: i + 1,
        lat: p.lat,
        lon: p.lon,
        name: p.name,
        sel: sel === p.id,
        color: TYPE_COLOR[p.type],
        detalle: `${TYPES[p.type]} · ${real ? '' : 'a '}${fmt(p.d)}${p.open24 ? ' · Atiende 24 horas' : ''}`,
        telefono: p.phone,
        ruta: true
      })),
    [enLista, sel, real]
  );
  const puntos = useMemo<PuntoMapa[]>(
    () =>
      fueraDeLista.map((p) => ({
        id: p.id,
        lat: p.lat,
        lon: p.lon,
        name: p.name,
        tipo: p.type,
        detalle: `${TYPES[p.type]} · ${fmt(p.d)}`,
        telefono: p.phone
      })),
    [fueraDeLista]
  );
  const textoBoton = textoVerMas(vets.length, verMas);
  const toggle = (id: string) => setSel((s) => (s === id ? null : id));

  // Sin ninguna veterinaria en los datos, un mapa vacío solo haría esperar: se dice y se ofrece otra vía.
  if (hayVets === false) {
    return (
      <div className="regla-arriba">
        <EstadoCarga
          estado="vacio"
          que="las veterinarias"
          vacio={
            <>
              <p className="estado-titulo">Todavía no tenemos veterinarias en el directorio.</p>
              <p className="muted prose">Estamos sumándolas. Mientras tanto, búscalas en Google Maps y llama antes de ir para confirmar que atienden emergencias.</p>
              <div className="fila">
                <BuscarVeterinariasMaps clase="b b-md b-dark" />
              </div>
            </>
          }
        />
      </div>
    );
  }

  return (
    <>
      <AvisoDatos donde="mascotas" />
      <div ref={resultados}>
        {zona && (
          <div className="aviso-zona">
            <p role="status" className="meta">
              {carga.estado === 'listo'
                ? vets.length > 0
                  ? 'Mostrando veterinarias de esta zona del mapa, del centro hacia afuera.'
                  : 'No hay veterinarias registradas en esta zona del mapa.'
                : carga.estado === 'cargando'
                  ? 'Buscando veterinarias en esta zona del mapa…'
                  : 'No se pudo buscar en esta zona del mapa.'}
            </p>
            <button type="button" onClick={() => cambiarZona(null)} className="b b-sm b-line">
              <LocateIcon size={16} />
              <span>Volver a cerca de mí</span>
            </button>
          </div>
        )}
        <div className="cerca-rejilla">
          <div className="cerca-mapa">
            <MapView
              label="Mapa de veterinarias cercanas"
              markers={markers}
              puntos={puntos}
              user={pos}
              fitKey={zona ? null : `pet|${verMas}|${pos.lat}|${pos.lon}|${carga.estado}`}
              onSelect={toggle}
              onBuscarZona={cambiarZona}
              style={{ aspectRatio: '1/1', maxHeight: 560 }}
            />
            {vets.length > 0 && <LeyendaMapa tipos={['veterinaria']} hayPuntos={puntos.length > 0} />}
          </div>
          <div className="regla-arriba">
            {carga.estado !== 'listo' && (
              <EstadoCarga
                estado={carga.estado}
                tipoError={carga.estado === 'error' ? carga.tipo : undefined}
                onReintentar={reintentar}
                que={zona ? 'las veterinarias de esta zona' : 'las veterinarias cercanas'}
              />
            )}
            {carga.estado === 'listo' && vets.length === 0 && (
              <EstadoCarga
                estado="vacio"
                que="las veterinarias cercanas"
                vacio={
                  <>
                    <p className="estado-titulo">{`No tenemos veterinarias registradas ${donde}.`}</p>
                    {zona && <p className="muted prose">Mueve o aleja el mapa y vuelve a buscar, o búscalas en Google Maps.</p>}
                    <div className="fila">
                      {zona && (
                        <button type="button" onClick={() => cambiarZona(null)} className="b b-md b-dark">
                          <LocateIcon size={16} />
                          <span>Volver a cerca de mí</span>
                        </button>
                      )}
                      <BuscarVeterinariasMaps />
                    </div>
                  </>
                }
              />
            )}
            {enLista.map((p, i) => (
              <PlaceRow key={p.id} place={p} n={i + 1} variant="vet" selected={sel === p.id} desdeUbicacionReal={real} onPick={() => toggle(p.id)} />
            ))}
            {textoBoton && (
              <button
                type="button"
                onClick={() => {
                  setVerMas(!verMas);
                  setSel(null);
                }}
                aria-expanded={verMas}
                className="b b-text cerca-ver-mas"
              >
                {textoBoton}
              </button>
            )}
            {verMas && vets.length > LISTA_MAXIMA && (
              <p className="muted meta cerca-mas">{`Hay ${miles(vets.length)} veterinarias ${donde}. Las demás están en el mapa como círculos.`}</p>
            )}
            <Link href="/directorio?tipo=veterinaria" className="b b-text cerca-ver-mas">
              Buscar veterinarias en todo el Perú
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
