'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react';
import { ALL_DEPTS, TYPES } from '@/data/content';
import { scrollBehavior } from '@/lib/scroll';
import { ArrowIcon } from './Icons';
import { Notice } from './Notice';

interface FormState {
  rol: 'rep' | 'sug';
  tipo: string;
  nombre: string;
  ruc: string;
  renipress: string;
  depto: string;
  distrito: string;
  direccion: string;
  telefono: string;
  telEmergencia: string;
  horario: string;
  atiende24: boolean;
  contacto: string;
  cargo: string;
  email: string;
  celular: string;
  veraz: boolean;
  privacidad: boolean;
}

type Errors = Partial<Record<keyof FormState, string>>;

const EMPTY: FormState = {
  rol: 'rep', tipo: '', nombre: '', ruc: '', renipress: '', depto: '', distrito: '', direccion: '', telefono: '', telEmergencia: '', horario: '',
  atiende24: false, contacto: '', cargo: '', email: '', celular: '', veraz: false, privacidad: false
};

function validate(f: FormState): Errors {
  const e: Errors = {};
  if (!f.tipo) e.tipo = 'Elige el tipo de institución.';
  if (!f.nombre.trim()) e.nombre = 'Escribe el nombre de la institución.';
  if (f.ruc.trim() && !/^\d{11}$/.test(f.ruc.trim())) e.ruc = 'El RUC tiene 11 números, sin espacios.';
  if (!f.depto) e.depto = 'Elige el departamento.';
  if (!f.direccion.trim()) e.direccion = 'Escribe la dirección.';
  if (!f.telefono.trim()) e.telefono = 'Escribe un teléfono de atención.';
  if (!f.contacto.trim()) e.contacto = 'Escribe tus nombres y apellidos.';
  if (!f.email.trim()) e.email = 'Escribe tu correo electrónico.';
  else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email.trim())) e.email = 'Revisa el correo: debe verse como nombre@dominio.com.';
  if (!f.veraz) e.veraz = 'Marca la declaración para poder enviar.';
  if (!f.privacidad) e.privacidad = 'Acepta la política de privacidad y el aviso legal para poder enviar.';
  return e;
}

function Field({ label, id, error, wide, children }: { label: string; id: string; error?: string; wide?: boolean; children: ReactNode }) {
  return (
    <div className={wide ? 'f-field campo-ancho' : 'f-field'}>
      <label htmlFor={id} className="f-label">{label}</label>
      {children}
      {error && (
        <span id={`${id}-err`} className="f-error">
          {error}
        </span>
      )}
    </div>
  );
}

const aria = (id: string, error?: string, required?: boolean) => ({
  id,
  'aria-required': required || undefined,
  'aria-invalid': error ? true : undefined,
  'aria-describedby': error ? `${id}-err` : undefined
});

export function RegisterForm() {
  const [f, setF] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);
  const summaryRef = useRef<HTMLDivElement>(null);
  const errorKeys = Object.keys(errors) as (keyof FormState)[];

  // Al fallar el envío, el foco pasa al resumen para que lectores de pantalla y teclado lo encuentren.
  useEffect(() => {
    if (Object.keys(errors).length) summaryRef.current?.focus();
  }, [errors]);

  const text = (k: keyof FormState) => (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF((s) => ({ ...s, [k]: e.target.value }));
  const check = (k: keyof FormState) => (e: ChangeEvent<HTMLInputElement>) => setF((s) => ({ ...s, [k]: e.target.checked }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const found = validate(f);
    setErrors(found);
    if (Object.keys(found).length) return;
    // TODO: enviar a un backend. Por ahora el envío solo se simula y no se guarda nada.
    setSent(true);
    window.scrollTo({ top: 0, behavior: scrollBehavior() });
  };

  if (sent) {
    return (
      <div className="confirmacion">
        <p className="eyebrow">Versión de prueba</p>
        <div role="status" className="confirmacion-titulo">Tu solicitud no se envió.</div>
        <p className="prose">
          Este formulario todavía no guarda ni envía datos, así que nadie recibió la información de {f.nombre.trim() || 'tu institución'}. Cuando el sitio esté en línea, aquí verás tu número de solicitud y te escribiremos a {f.email.trim()}.
        </p>
        <div className="fila">
          <Link href="/" className="b b-lg b-dark">Volver al inicio</Link>
          <button
            type="button"
            className="b b-lg b-line"
            onClick={() => {
              setSent(false);
              setF(EMPTY);
              setErrors({});
            }}
          >
            Probar de nuevo
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="formulario">
      <Notice>Versión de prueba: este formulario todavía no envía datos. Puedes recorrerlo para ver cómo funcionará.</Notice>

      <fieldset className="grupo-opciones">
        <legend className="leyenda">Tipo de solicitud</legend>
        <label className="opcion">
          <input type="radio" name="rol" checked={f.rol === 'rep'} onChange={() => setF((s) => ({ ...s, rol: 'rep' }))} className="f-check" />
          <span>Represento a la institución</span>
        </label>
        <label className="opcion">
          <input type="radio" name="rol" checked={f.rol === 'sug'} onChange={() => setF((s) => ({ ...s, rol: 'sug' }))} className="f-check" />
          <span>Quiero sugerir una institución que no aparece</span>
        </label>
      </fieldset>

      <fieldset className="grupo-campos">
        <legend className="leyenda">Datos de la institución</legend>
        <Field label="Tipo de institución *" id="f-tipo" error={errors.tipo}>
          <select name="tipo" value={f.tipo} onChange={text('tipo')} className="f-input" {...aria('f-tipo', errors.tipo, true)}>
            <option value="">Selecciona</option>
            {Object.entries(TYPES).map(([k, l]) => (
              <option key={k} value={k}>{l}</option>
            ))}
          </select>
        </Field>
        <Field label="Nombre de la institución *" id="f-nombre" error={errors.nombre}>
          <input name="nombre" value={f.nombre} onChange={text('nombre')} autoComplete="organization" className="f-input" {...aria('f-nombre', errors.nombre, true)} />
        </Field>
        <Field label="RUC (opcional)" id="f-ruc" error={errors.ruc}>
          <input name="ruc" inputMode="numeric" maxLength={11} value={f.ruc} onChange={text('ruc')} className="f-input" {...aria('f-ruc', errors.ruc)} />
        </Field>
        <Field label="Código RENIPRESS (centros de salud)" id="f-renipress">
          <input name="renipress" value={f.renipress} onChange={text('renipress')} className="f-input" id="f-renipress" />
        </Field>
        <Field label="Departamento *" id="f-depto" error={errors.depto}>
          <select name="depto" value={f.depto} onChange={text('depto')} className="f-input" {...aria('f-depto', errors.depto, true)}>
            <option value="">Selecciona</option>
            {ALL_DEPTS.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </Field>
        <Field label="Provincia y distrito" id="f-distrito">
          <input name="distrito" value={f.distrito} onChange={text('distrito')} placeholder="ej. Lima, San Juan de Lurigancho" className="f-input" id="f-distrito" />
        </Field>
        <Field label="Dirección *" id="f-direccion" error={errors.direccion} wide>
          <input name="direccion" value={f.direccion} onChange={text('direccion')} autoComplete="street-address" className="f-input" {...aria('f-direccion', errors.direccion, true)} />
        </Field>
        <Field label="Teléfono de atención *" id="f-telefono" error={errors.telefono}>
          <input name="telefono" type="tel" value={f.telefono} onChange={text('telefono')} autoComplete="tel" className="f-input" {...aria('f-telefono', errors.telefono, true)} />
        </Field>
        <Field label="Teléfono de emergencias" id="f-telEmergencia">
          <input name="telEmergencia" type="tel" value={f.telEmergencia} onChange={text('telEmergencia')} className="f-input" id="f-telEmergencia" />
        </Field>
        <Field label="Horario de atención" id="f-horario">
          <input name="horario" value={f.horario} onChange={text('horario')} placeholder="ej. Lun a sáb, 8:00 a. m. – 8:00 p. m." className="f-input" id="f-horario" />
        </Field>
        <label className="opcion opcion-al-final">
          <input type="checkbox" name="atiende24" checked={f.atiende24} onChange={check('atiende24')} className="f-check" />
          <span>Atiende las 24 horas</span>
        </label>
      </fieldset>

      <fieldset className="grupo-campos">
        <legend className="leyenda">Tus datos de contacto</legend>
        <Field label="Nombres y apellidos *" id="f-contacto" error={errors.contacto}>
          <input name="contacto" value={f.contacto} onChange={text('contacto')} autoComplete="name" className="f-input" {...aria('f-contacto', errors.contacto, true)} />
        </Field>
        <Field label="Cargo" id="f-cargo">
          <input name="cargo" value={f.cargo} onChange={text('cargo')} autoComplete="organization-title" className="f-input" id="f-cargo" />
        </Field>
        <Field label="Correo electrónico *" id="f-email" error={errors.email}>
          <input name="email" type="email" value={f.email} onChange={text('email')} autoComplete="email" className="f-input" {...aria('f-email', errors.email, true)} />
        </Field>
        <Field label="Celular" id="f-celular">
          <input name="celular" type="tel" value={f.celular} onChange={text('celular')} autoComplete="tel" className="f-input" id="f-celular" />
        </Field>
      </fieldset>

      <div className="grupo-opciones regla-arriba" style={{ paddingTop: 20 }}>
        <div>
          <label className="opcion opcion-larga">
            <input type="checkbox" name="veraz" checked={f.veraz} onChange={check('veraz')} className="f-check" {...aria('f-veraz', errors.veraz, true)} />
            <span>Declaro que la información enviada es verdadera. *</span>
          </label>
          {errors.veraz && <span id="f-veraz-err" className="f-error f-error-opcion">{errors.veraz}</span>}
        </div>
        <div>
          <label className="opcion opcion-larga">
            <input type="checkbox" name="privacidad" checked={f.privacidad} onChange={check('privacidad')} className="f-check" {...aria('f-privacidad', errors.privacidad, true)} />
            <span>
              He leído y acepto la <Link href="/privacidad">Política de privacidad</Link> y el <Link href="/aviso-legal">Aviso legal</Link>. *
            </span>
          </label>
          {errors.privacidad && <span id="f-privacidad-err" className="f-error f-error-opcion">{errors.privacidad}</span>}
        </div>
      </div>

      {errorKeys.length > 0 && (
        <div ref={summaryRef} tabIndex={-1} role="alert" className="notice resumen-errores">
          <strong>
            {errorKeys.length === 1 ? 'Falta corregir 1 campo para enviar:' : `Faltan por corregir ${errorKeys.length} campos para enviar:`}
          </strong>
          <ul>
            {errorKeys.map((k) => (
              <li key={k}>
                <a
                  href={`#f-${k}`}
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById(`f-${k}`)?.focus();
                  }}
                >
                  {errors[k]}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="formulario-envio">
        <button type="submit" className="b b-xl b-dark">
          <span>Enviar solicitud</span>
          <ArrowIcon />
        </button>
        <span className="muted meta">* Campos obligatorios</span>
      </div>
    </form>
  );
}
