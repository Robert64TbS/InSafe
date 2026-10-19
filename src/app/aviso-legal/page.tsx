import type { Metadata } from 'next';
import { H, LegalPage, P } from '@/components/LegalPage';

export const metadata: Metadata = {
  title: 'Aviso legal',
  description: 'Condiciones de uso e información legal de InSafe.',
  robots: { index: false }
};

export default function AvisoLegalPage() {
  return (
    <LegalPage title="Aviso legal" crumb="Aviso legal" otherHref="/privacidad" otherLabel="Ver Política de privacidad">
      <div style={{ margin: '24px 0 8px', padding: '16px 18px', background: 'var(--color-text)', color: 'var(--color-bg)', fontWeight: 700, fontSize: 17, lineHeight: 1.4 }}>
        InSafe no presta servicios de salud ni de emergencia. Si tu vida o la de otra persona está en riesgo, llama directamente al 106 (SAMU), 116 (Bomberos) o 105 (Policía).
      </div>
      <H>1. Titular del sitio</H>
      <P>Este sitio es operado por [razón social], con RUC [número] y domicilio en [dirección]. Contacto: [correo].</P>
      <H>2. Naturaleza del servicio</H>
      <P>
        InSafe es un directorio informativo y gratuito de instituciones públicas y privadas. No tiene relación contractual con las instituciones listadas, salvo que se indique lo contrario.
      </P>
      <H>3. Exactitud de la información</H>
      <P>
        Los datos provienen de fuentes públicas y de las propias instituciones. Procuramos mantenerlos actualizados y mostramos la fecha de última verificación de cada ficha, pero teléfonos, horarios y servicios pueden cambiar sin aviso.
      </P>
      <H>4. Limitación de responsabilidad</H>
      <P>
        No somos responsables de la atención que brinden las instituciones listadas, ni de los daños derivados de información desactualizada o de interrupciones del sitio.
      </P>
      <H>5. Guías de primeros auxilios</H>
      <P>
        Las guías para personas y mascotas son orientativas. No sustituyen una capacitación formal ni la atención de un profesional de la salud o de un médico veterinario.
      </P>
      <H>6. Enlaces a terceros</H>
      <P>El sitio enlaza a servicios externos de mapas y rutas. Su uso se rige por las condiciones de cada proveedor.</P>
      <H>7. Propiedad intelectual</H>
      <P>
        El diseño, los textos y la marca de InSafe pertenecen a su titular. Los nombres y logotipos de las instituciones pertenecen a sus respectivos dueños.
      </P>
      <H>8. Ley aplicable</H>
      <P last>Este aviso se rige por las leyes de la República del Perú. Cualquier controversia se someterá a los jueces y tribunales de [ciudad].</P>
    </LegalPage>
  );
}
