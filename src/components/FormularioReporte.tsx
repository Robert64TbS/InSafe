'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useCarga } from '@/hooks/useDatos';
import { cargarDepartamento } from '@/lib/datos';
import { departamentoDeId, hrefFicha } from '@/lib/ids';
import { scrollBehavior } from '@/lib/scroll';
import { Notice } from './Notice';

const PROBLEMAS = [
  ['telefono', 'El teléfono no es correcto o no contestan'],
  ['direccion', 'La dirección o la ubicación en el mapa están mal'],
  ['horario', 'El horario o "Atiende 24 horas" no es correcto'],
  ['cerrado', 'Ya no funciona o cerró'],
  ['otro', 'Otro problema']
] as const;

type Problema = (typeof PROBLEMAS)[number][0];

/** Formulario de /reportar?id=<lugar>. El envío todavía es simulado: no guarda ni manda nada. */
export function FormularioReporte() {
  const id = useSearchParams().get('id') ?? '';
  const depto = departamentoDeId(id);
  const [carga] = useCarga(depto, () => cargarDepartamento(depto ?? ''));
  const lugar = carga.estado === 'listo' ? carga.datos.find((p) => p.id === id) : undefined;

  const [problema, setProblema] = useState<Problema | ''>('');
  const [detalle, setDetalle] = useState('');
  const [correo, setCorreo] = useState('');
  const [errores, setErrores] = useState<{ problema?: string; detalle?: string; correo?: string }>({});
  const [enviado, setEnviado] = useState(false);
  const resumen = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (Object.keys(errores).length) resumen.current?.focus();
  }, [errores]);

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    const err: typeof errores = {};
    if (!problema) err.problema = 'Elige qué dato está mal.';
    if (detalle.trim().length < 10) err.detalle = 'Cuéntanos un poco más (al menos 10 letras): por ejemplo, el teléfono correcto.';
    if (correo.trim() && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(correo.trim())) err.correo = 'Revisa el correo: debe verse como nombre@dominio.com.';
    setErrores(err);
    if (Object.keys(err).length) return;
    // TODO (Fase 3): enviar al Worker de reportes. Por ahora no se guarda nada.
    setEnviado(true);
    window.scrollTo({ top: 0, behavior: scrollBehavior() });
  };

  const nombre = lugar?.name ?? (carga.estado === 'cargando' && depto ? 'Cargando…' : null);

  if (enviado) {
    return (
      <div className="confirmacion">
        <p className="eyebrow">Versión de prueba</p>
        <div role="status" className="confirmacion-titulo">Tu reporte no se envió.</div>
        <p className="prose">
          Este formulario todavía no guarda ni envía datos. Cuando el sitio esté en línea, revisaremos el reporte y corregiremos la ficha
          {correo.trim() ? `, y te escribiremos a ${correo.trim()}` : ''}.
        </p>
        <div className="fila">
          {lugar ? (
            <Link href={hrefFicha(lugar.id)} className="b b-lg b-dark">Volver a la ficha</Link>
          ) : (
            <Link href="/directorio" className="b b-lg b-dark">Volver al directorio</Link>
          )}
        </div>
      </div>
    );
  }

  const errorKeys = Object.keys(errores) as (keyof typeof errores)[];
  return (
    <form onSubmit={enviar} noValidate className="formulario">
      <Notice>Versión de prueba: este formulario todavía no envía datos.</Notice>

      {nombre && (
        <p className="prose" style={{ margin: 0 }}>
          Institución: <strong>{nombre}</strong>
        </p>
      )}

      <fieldset className="grupo-opciones" aria-describedby={errores.problema ? 'r-problema-err' : undefined}>
        <legend className="leyenda">¿Qué dato está mal? *</legend>
        {PROBLEMAS.map(([valor, texto], i) => (
          <label key={valor} className="opcion">
            <input type="radio" name="problema" id={i === 0 ? 'r-problema' : undefined} value={valor} checked={problema === valor} onChange={() => setProblema(valor)} className="f-check" />
            <span>{texto}</span>
          </label>
        ))}
        {errores.problema && <span id="r-problema-err" className="f-error">{errores.problema}</span>}
      </fieldset>

      <div className="f-field">
        <label htmlFor="r-detalle" className="f-label">¿Cuál es el dato correcto? *</label>
        <textarea
          id="r-detalle"
          name="detalle"
          value={detalle}
          onChange={(e) => setDetalle(e.target.value)}
          rows={4}
          className="f-input f-area"
          aria-required
          aria-invalid={errores.detalle ? true : undefined}
          aria-describedby={errores.detalle ? 'r-detalle-err' : undefined}
        />
        {errores.detalle && <span id="r-detalle-err" className="f-error">{errores.detalle}</span>}
      </div>

      <div className="f-field">
        <label htmlFor="r-correo" className="f-label">Tu correo (opcional, solo para avisarte cuando lo corrijamos)</label>
        <input
          id="r-correo"
          name="correo"
          type="email"
          autoComplete="email"
          value={correo}
          onChange={(e) => setCorreo(e.target.value)}
          className="f-input"
          aria-invalid={errores.correo ? true : undefined}
          aria-describedby={errores.correo ? 'r-correo-err' : undefined}
        />
        {errores.correo && <span id="r-correo-err" className="f-error">{errores.correo}</span>}
      </div>

      {errorKeys.length > 0 && (
        <div ref={resumen} tabIndex={-1} role="alert" className="notice resumen-errores">
          <strong>{errorKeys.length === 1 ? 'Falta corregir 1 campo para enviar:' : `Faltan por corregir ${errorKeys.length} campos para enviar:`}</strong>
          <ul>
            {errorKeys.map((k) => (
              <li key={k}>
                <a
                  href={`#r-${k}`}
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById(`r-${k}`)?.focus();
                  }}
                >
                  {errores[k]}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="formulario-envio">
        <button type="submit" className="b b-xl b-dark">Enviar reporte</button>
        <span className="muted meta">* Campos obligatorios</span>
      </div>
    </form>
  );
}
