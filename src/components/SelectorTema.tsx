'use client';

import { useSyncExternalStore } from 'react';
import { aplicarPreferenciaTema, leerPreferenciaTema, type PreferenciaTema } from '@/lib/tema';
import { AutoTemaIcon, LunaIcon, SolIcon } from './Icons';

const SIGUIENTE: Record<PreferenciaTema, PreferenciaTema> = { sistema: 'claro', claro: 'oscuro', oscuro: 'sistema' };
const NOMBRE: Record<PreferenciaTema, string> = { sistema: 'automático', claro: 'claro', oscuro: 'oscuro' };
const ICONO = { sistema: AutoTemaIcon, claro: SolIcon, oscuro: LunaIcon };
const OPCIONES: [PreferenciaTema, string][] = [
  ['sistema', 'Automático'],
  ['claro', 'Claro'],
  ['oscuro', 'Oscuro']
];

// Suscripción mínima para que todos los selectores (y otras pestañas) vean el mismo valor.
const oyentes = new Set<() => void>();
const suscribir = (cb: () => void) => {
  oyentes.add(cb);
  window.addEventListener('storage', cb);
  return () => {
    oyentes.delete(cb);
    window.removeEventListener('storage', cb);
  };
};

function usePreferenciaTema() {
  // En el servidor no hay preferencia: se muestra "automático" y el navegador corrige al hidratar.
  const actual = useSyncExternalStore(suscribir, leerPreferenciaTema, () => 'sistema' as const);
  const elegir = (p: PreferenciaTema) => {
    aplicarPreferenciaTema(p);
    oyentes.forEach((cb) => cb());
  };
  return [actual, elegir] as const;
}

/** Botón de la cabecera (escritorio) que alterna entre tema automático, claro y oscuro. */
export function SelectorTema() {
  const [actual, elegir] = usePreferenciaTema();
  const siguiente = SIGUIENTE[actual];
  const Icono = ICONO[actual];

  return (
    <button
      type="button"
      className="b b-md b-line selector-tema"
      onClick={() => elegir(siguiente)}
      aria-label={`Tema ${NOMBRE[actual]}. Cambiar a ${NOMBRE[siguiente]}`}
      title={`Tema ${NOMBRE[actual]}`}
    >
      <Icono />
    </button>
  );
}

/** Las tres opciones a la vista, para la hoja "Más" del móvil. */
export function SelectorTemaOpciones() {
  const [actual, elegir] = usePreferenciaTema();
  return (
    <div className="segmentos segmentos-llenos" role="group" aria-label="Tema">
      {OPCIONES.map(([valor, texto]) => (
        <button key={valor} type="button" className="segmento" aria-pressed={actual === valor} onClick={() => elegir(valor)}>
          {texto}
        </button>
      ))}
    </div>
  );
}
