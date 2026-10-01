import type { Metadata } from "next";
import { H, LegalPage, P } from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Política de privacidad",
  description:
    "Cómo InSafe trata tus datos personales conforme a la Ley N.° 29733.",
  robots: { index: false },
};

export default function PrivacidadPage() {
  return (
    <LegalPage
      title="Política de privacidad"
      crumb="Política de privacidad"
      otherHref="/aviso-legal"
      otherLabel="Ver Aviso legal"
    >
      <H>1. Quiénes somos</H>
      <P>
        InSafe es un directorio informativo operado por [razón social], con RUC
        [número] y domicilio en [dirección]. Para cualquier consulta sobre tus
        datos escríbenos a [correo de privacidad].
      </P>
      <H>2. Qué datos tratamos</H>
      <P>
        <strong>Ubicación.</strong> Si nos das permiso, el navegador nos indica
        tu ubicación aproximada. Se usa solo en tu dispositivo para ordenar los
        resultados por distancia; no se envía a nuestros servidores ni se
        almacena.
      </P>
      <P>
        <strong>Formulario de registro.</strong> Nombre, cargo, correo y celular
        de la persona de contacto, y los datos de la institución que se solicita
        publicar.
      </P>
      <P>
        <strong>Datos de uso.</strong> Estadísticas agregadas sobre páginas
        visitadas y tipo de dispositivo, que no permiten identificarte.
      </P>
      <H>3. Para qué los usamos</H>
      <P>
        Para verificar y publicar las instituciones del directorio, comunicarnos
        contigo sobre tu solicitud y mejorar el funcionamiento del sitio. No
        usamos tus datos con fines publicitarios.
      </P>
      <H>4. Base legal</H>
      <P>
        Tratamos los datos conforme a la Ley N.° 29733, Ley de Protección de
        Datos Personales, y su reglamento. Al enviar el formulario nos das tu
        consentimiento para tratar los datos indicados con las finalidades
        descritas.
      </P>
      <H>5. Con quién los compartimos</H>
      <P>
        No vendemos ni cedemos tus datos. Trabajamos con proveedores de
        alojamiento web y de mapas que procesan información técnica para que el
        sitio funcione. Al abrir una ruta o un mapa externo, se aplican las
        políticas de ese servicio.
      </P>
      <H>6. Cuánto tiempo los conservamos</H>
      <P>
        Los datos de contacto de una solicitud se conservan mientras la ficha
        esté publicada o hasta que pidas su eliminación. Las solicitudes no
        aprobadas se eliminan a los [plazo] meses.
      </P>
      <H>7. Tus derechos</H>
      <P>
        Puedes ejercer tus derechos de acceso, rectificación, cancelación y
        oposición escribiendo a [correo de privacidad]. Si consideras que no
        fueron atendidos, puedes presentar un reclamo ante la Autoridad Nacional
        de Protección de Datos Personales del Ministerio de Justicia y Derechos
        Humanos.
      </P>
      <H>8. Cookies</H>
      <P>
        Usamos solo las cookies técnicas necesarias para que el sitio funcione y
        recuerde tus preferencias. No usamos cookies publicitarias.
      </P>
      <H>9. Cambios</H>
      <P last>
        Si modificamos esta política, publicaremos la nueva versión en esta
        página con su fecha de actualización.
      </P>
    </LegalPage>
  );
}
