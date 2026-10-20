'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { useCercanos } from '@/hooks/useDatos';
import { RADIO_CERCA_KM } from '@/lib/celdas';
import { fmt, routeUrl, telOf } from '@/lib/format';
import { hrefFicha } from '@/lib/ids';
import { EstadoCarga } from './EstadoCarga';
import { ArrowIcon } from './Icons';
import { Section } from './Section';

/** Bloque "Mascotas" del inicio: tres veterinarias más cercanas. */
export function PetsTeaser() {
  const [carga, reintentar] = useCercanos();
  const vets = useMemo(() => (carga.estado === 'listo' ? carga.datos.filter((p) => p.type === 'veterinaria').slice(0, 3) : []), [carga]);
  return (
    <Section pad="section" style={{ background: 'var(--color-surface)' }} innerStyle={{ display: 'flex', flexWrap: 'wrap', gap: '24px 48px', alignItems: 'flex-start' }}>
      <div style={{ flex: '1 1 300px' }}>
        <h2 className="h-section" style={{ margin: '0 0 12px', textWrap: 'balance' }}>¿Tu mascota tiene una emergencia?</h2>
        <p className="prose" style={{ margin: '0 0 20px', maxWidth: 400, color: 'var(--color-neutral-800)' }}>
          Veterinarias cercanas, cuáles atienden de noche y qué hacer mientras llegas.
        </p>
        <Link href="/mascotas" className="b b-lg b-dark">
          <span>Ver veterinarias cerca</span>
          <ArrowIcon />
        </Link>
      </div>
      <div style={{ flex: '2 1 520px', minWidth: 0 }}>
        {carga.estado !== 'listo' ? (
          <EstadoCarga estado={carga.estado} tipoError={carga.estado === 'error' ? carga.tipo : undefined} onReintentar={reintentar} que="las veterinarias cercanas" filas={2} />
        ) : vets.length === 0 ? (
          <EstadoCarga estado="vacio" que="las veterinarias cercanas" vacio={<p className="muted">{`No tenemos veterinarias registradas a menos de ${RADIO_CERCA_KM} km.`}</p>} />
        ) : (
          <div className="grid-rule" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,200px),1fr))' }}>
            {vets.map((v) => (
              <Link key={v.id} href={hrefFicha(v.id)} prefetch={false} className="hover-neutral" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 6, minHeight: 150, textDecoration: 'none', color: 'var(--color-text)' }}>
                <span className="eyebrow">{v.open24 ? 'Atiende 24 horas' : 'Veterinaria'}</span>
                <span style={{ fontWeight: 700, fontSize: 18, lineHeight: 1.2 }}>{v.name}</span>
                <span className="muted meta" style={{ marginTop: 'auto' }}>
                  {fmt(v.d)} · {v.address}
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </Section>
  );
}

/** Bloque "Farmacias cerca" del inicio. No dice cuáles están de turno: ese dato aún no lo tenemos. */
export function Pharmacies() {
  const [carga, reintentar] = useCercanos();
  const list = useMemo(() => (carga.estado === 'listo' ? carga.datos.filter((p) => p.type === 'farmacia').slice(0, 4) : []), [carga]);
  return (
    <Section pad="section" innerStyle={{ display: 'flex', flexWrap: 'wrap', gap: '24px 48px' }}>
      <div style={{ flex: '1 1 280px' }}>
        <h2 className="h-section" style={{ margin: '0 0 12px' }}>Farmacias cerca</h2>
        <p className="prose" style={{ margin: 0, maxWidth: 360, color: 'var(--color-neutral-800)' }}>
          Boticas y farmacias cercanas, de la más cercana a la más lejana. Si no atiende 24 horas, llama antes de ir.
        </p>
      </div>
      <div style={{ flex: '3 1 560px', minWidth: 0 }}>
        {carga.estado !== 'listo' ? (
          <EstadoCarga estado={carga.estado} tipoError={carga.estado === 'error' ? carga.tipo : undefined} onReintentar={reintentar} que="las farmacias cercanas" filas={2} />
        ) : list.length === 0 ? (
          <EstadoCarga estado="vacio" que="las farmacias cercanas" vacio={<p className="muted">{`No tenemos farmacias registradas a menos de ${RADIO_CERCA_KM} km.`}</p>} />
        ) : (
          <div className="grid-rule" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,220px),1fr))' }}>
            {list.map((f) => (
              <div key={f.id} style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 6, minHeight: 170 }}>
                <span className="eyebrow">{f.open24 ? 'Atiende 24 horas' : 'Farmacia'}</span>
                <span style={{ fontWeight: 700, fontSize: 18, lineHeight: 1.2 }}>{f.name}</span>
                <span className="muted meta">
                  {f.address} · {fmt(f.d)}
                </span>
                <div style={{ display: 'flex', gap: 8, marginTop: 'auto', paddingTop: 10 }}>
                  {f.phone ? (
                    <a href={telOf(f.phone)} className="b b-sm b-dark">
                      Llamar<span className="sr-only"> a {f.name}</span>
                    </a>
                  ) : (
                    <span className="muted meta sin-telefono">Sin teléfono registrado</span>
                  )}
                  <a href={routeUrl(f)} target="_blank" rel="noopener noreferrer" className="b b-sm b-line">
                    Cómo llegar<span className="sr-only"> a {f.name} (se abre en otra pestaña)</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Section>
  );
}
