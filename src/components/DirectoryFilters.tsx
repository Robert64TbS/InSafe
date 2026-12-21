'use client';

import { useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { TYPES } from '@/data/content';
import { BuscarIcon, CerrarIcon, IconoTipo, RelojIcon, UbicacionIcon } from './Icons';

export interface DirFilters {
  q: string;
  depto: string;
  tipo: string;
  h24: boolean;
}

const keyOf = (f: DirFilters) => JSON.stringify([f.q, f.depto, f.tipo, f.h24]);


/** `departamentos`: los que tienen datos publicados (del índice). Mientras carga llega vacío. */
export function DirectoryFilters({ initial, departamentos }: { initial: DirFilters; departamentos: string[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const [f, setF] = useState(initial);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const boton24 = useRef<HTMLButtonElement>(null);
  const hayFiltros = Boolean(f.q.trim() || f.depto || f.tipo || f.h24);
  // Si la URL trae un departamento que aún no está en la lista (cargando o sin datos), se conserva como opción.
  const opcionesDepto = f.depto && !departamentos.includes(f.depto) ? [f.depto, ...departamentos] : departamentos;

  // Si la URL cambia por otra vía (p. ej. el botón "atrás"), reflejarlo en los campos.
  // Los cambios que empujamos nosotros mismos no se vuelven a copiar, para no pisar lo que el usuario sigue escribiendo.
  const urlKey = keyOf(initial);
  const [seenKey, setSeenKey] = useState(urlKey);
  const [pushedKey, setPushedKey] = useState(urlKey);
  if (urlKey !== seenKey) {
    setSeenKey(urlKey);
    if (urlKey !== pushedKey) {
      setF(initial);
      setPushedKey(urlKey);
    }
  }

  const push = (next: DirFilters) => {
    setPushedKey(keyOf({ ...next, q: next.q.trim() }));
    const p = new URLSearchParams();
    if (next.q.trim()) p.set('q', next.q.trim());
    if (next.depto) p.set('depto', next.depto);
    if (next.tipo) p.set('tipo', next.tipo);
    if (next.h24) p.set('h24', '1');
    const qs = p.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const update = (patch: Partial<DirFilters>, debounce = false) => {
    const next = { ...f, ...patch };
    setF(next);
    if (timer.current) clearTimeout(timer.current);
    if (debounce) timer.current = setTimeout(() => push(next), 300);
    else push(next);
  };

  return (
    <form
      role="search"
      aria-label="Buscar en el directorio"
      onSubmit={(e) => {
        e.preventDefault();
        if (timer.current) clearTimeout(timer.current);
        push(f);
      }}
      className="filtros-directorio"
    >
      <label className="f-field f-label filtro-buscar">
        <span>Buscar por nombre o dirección</span>
        <span className="campo-con-icono">
          <BuscarIcon size={18} />
          <input type="search" name="q" value={f.q} onChange={(e) => update({ q: e.target.value }, true)} placeholder="ej. Hospital Regional" className="f-input filtro-campo" />
        </span>
      </label>
      <label className="f-field f-label filtro-select">
        <span className="filtro-rotulo">
          <UbicacionIcon size={16} />
          Departamento
        </span>
        <select name="depto" value={f.depto} onChange={(e) => update({ depto: e.target.value })} className="f-input filtro-campo">
          <option value="">Todo el Perú</option>
          {opcionesDepto.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
      </label>
      <label className="f-field f-label filtro-select">
        <span className="filtro-rotulo">
          <IconoTipo tipo="hospital" size={16} />
          Tipo
        </span>
        <select name="tipo" value={f.tipo} onChange={(e) => update({ tipo: e.target.value })} className="f-input filtro-campo">
          <option value="">Todos los tipos</option>
          {Object.entries(TYPES).map(([k, label]) => (
            <option key={k} value={k}>{label}</option>
          ))}
        </select>
      </label>
      <div className="filtro-acciones">
        <button ref={boton24} type="button" aria-pressed={f.h24} onClick={() => update({ h24: !f.h24 })} className="b b-md b-line filtro-24">
          <RelojIcon size={16} />
          <span>Solo 24 horas</span>
        </button>
        {hayFiltros && (
          <button
            type="button"
            onClick={() => {
              update({ q: '', depto: '', tipo: '', h24: false });
              // Este botón desaparece al limpiar: el foco pasa al de al lado para no perderse.
              boton24.current?.focus();
            }}
            className="b b-md b-text filtro-limpiar"
          >
            <CerrarIcon size={16} />
            <span>Limpiar filtros</span>
          </button>
        )}
      </div>
    </form>
  );
}
