'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { useCercanos, useHayTipo } from '@/hooks/useDatos';
import { RADIO_CERCA_KM } from '@/lib/celdas';
import { fmt } from '@/lib/format';
import { hrefFicha } from '@/lib/ids';
import { EstadoCarga } from './EstadoCarga';
import { ArrowIcon } from './Icons';
import { BuscarVeterinariasMaps } from './PetsExplorer';
import { Section } from './Section';

/** Bloque "Mascotas" del inicio: tres veterinarias más cercanas. */
export function PetsTeaser() {
  const [carga, reintentar] = useCercanos();
  const hayVets = useHayTipo('veterinaria');
  const vets = useMemo(() => (carga.estado === 'listo' ? carga.datos.filter((p) => p.type === 'veterinaria').slice(0, 3) : []), [carga]);
  return (
    <Section pad="section" style={{ background: 'var(--color-surface)' }} innerStyle={{ display: 'flex', flexWrap: 'wrap', gap: '24px 48px', alignItems: 'flex-start' }}>
      <div style={{ flex: '1 1 300px' }}>
        <h2 className="h-section" style={{ margin: '0 0 12px', textWrap: 'balance' }}>¿Tu mascota tiene una emergencia?</h2>
        <p className="prose" style={{ margin: '0 0 20px', maxWidth: 400, color: 'var(--color-neutral-800)' }}>
          {hayVets === false ? 'Qué hacer mientras llegas al veterinario y dónde buscar uno abierto.' : 'Veterinarias cercanas, cuáles atienden de noche y qué hacer mientras llegas.'}
        </p>
        <Link href="/mascotas" className="b b-lg b-dark">
          <span>{hayVets === false ? 'Ver qué hacer' : 'Ver veterinarias cerca'}</span>
          <ArrowIcon />
        </Link>
      </div>
      <div style={{ flex: '2 1 520px', minWidth: 0 }}>
        {hayVets === false ? (
          <EstadoCarga
            estado="vacio"
            que="las veterinarias"
            vacio={
              <>
                <p className="muted">Todavía no tenemos veterinarias en el directorio.</p>
                <BuscarVeterinariasMaps />
              </>
            }
          />
        ) : carga.estado !== 'listo' ? (
          <EstadoCarga estado={carga.estado} tipoError={carga.estado === 'error' ? carga.tipo : undefined} onReintentar={reintentar} que="las veterinarias cercanas" filas={2} />
        ) : vets.length === 0 ? (
          <EstadoCarga estado="vacio" que="las veterinarias cercanas" vacio={
              <>
                <p className="muted">{`No tenemos veterinarias registradas a menos de ${RADIO_CERCA_KM} km.`}</p>
                <BuscarVeterinariasMaps />
              </>
            }
          />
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

