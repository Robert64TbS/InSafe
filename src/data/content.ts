import type { FuenteDato, PlaceType } from "@/lib/types";

export const LIMA: { lat: number; lon: number } = {
  lat: -12.0516,
  lon: -77.0347,
};
export const TYPES: Record<PlaceType, string> = {
  hospital: "Hospital",
  clinica: "Clínica",
  policlinico: "Policlínico",
  posta: "Posta médica",
  bomberos: "Bomberos",
  comisaria: "Comisaría",
  veterinaria: "Veterinaria",
  ambulancia: "Ambulancia",
};
/** Se muestra con la pestaña Ambulancias de "Cerca de ti": no son el 106 y pueden cobrar. */
export const NOTA_AMBULANCIAS =
  "Son servicios de traslado registrados en RENIPRESS, sobre todo privados, y pueden cobrar. Para una emergencia, llama gratis al 106.";
export const ALL_DEPTS: string[] = [
  "Amazonas",
  "Áncash",
  "Apurímac",
  "Arequipa",
  "Ayacucho",
  "Cajamarca",
  "Callao",
  "Cusco",
  "Huancavelica",
  "Huánuco",
  "Ica",
  "Junín",
  "La Libertad",
  "Lambayeque",
  "Lima",
  "Loreto",
  "Madre de Dios",
  "Moquegua",
  "Pasco",
  "Piura",
  "Puno",
  "San Martín",
  "Tacna",
  "Tumbes",
  "Ucayali",
];
export const NUMBERS: [string, string, string][] = [
  ["106", "Ambulancia SAMU", "Urgencias médicas"],
  ["116", "Bomberos", "Incendios y rescates"],
  ["105", "Policía Nacional", "Emergencias policiales"],
  ["117", "EsSalud", "Ambulancia para asegurados"],
  ["113", "Línea de salud", "Orientación · opción 5: salud mental"],
  ["100", "Línea 100", "Violencia familiar y sexual"],
];
export type GuideRow = [string, string, string, string[], string, string[]];
export const GUIDES: GuideRow[] = [
  [
    "rcp",
    "RCP en adultos",
    "La persona no responde ni respira",
    [
      "Llama al 106 o pide a alguien que llame.",
      "Coloca a la persona boca arriba sobre una superficie firme.",
      "Pon tus manos al centro del pecho y presiona fuerte, unas 2 veces por segundo.",
      "No te detengas hasta que llegue ayuda o la persona respire.",
    ],
    "Siempre. Llama antes de empezar o pide a alguien que llame mientras haces las compresiones.",
    [
      "Detener las compresiones para revisar si respira cada pocos segundos.",
      "Hacer RCP sobre una cama o superficie blanda.",
    ],
  ],
  [
    "atragantamiento",
    "Atragantamiento",
    "No puede hablar, toser ni respirar",
    [
      "Pregúntale si se está atragantando.",
      "Párate detrás y rodea su cintura con tus brazos.",
      "Puño sobre el ombligo, empuja hacia adentro y arriba con fuerza.",
      "Repite hasta que expulse el objeto. Si pierde el conocimiento, llama al 106 e inicia RCP.",
    ],
    "Si no logra expulsar el objeto, pierde el conocimiento o le cuesta respirar después.",
    [
      "Dar golpes en la espalda si la persona tose con fuerza: déjala toser.",
      "Meter los dedos a ciegas en su boca.",
    ],
  ],
  [
    "quemaduras",
    "Quemaduras",
    "Por fuego, líquidos calientes o sol",
    [
      "Enfría la zona con agua corriente durante 20 minutos.",
      "Retira anillos o ropa que no esté pegada a la piel.",
      "Cubre con un paño limpio o film plástico, sin apretar.",
      "Busca atención médica si la quemadura es grande o profunda.",
    ],
    "Si la quemadura es extensa, afecta cara, manos o genitales, o es por electricidad o químicos.",
    [
      "Aplicar pasta dental, aceite, mantequilla o hielo.",
      "Reventar las ampollas.",
    ],
  ],
  [
    "hemorragias",
    "Hemorragias",
    "Sangrado abundante por una herida",
    [
      "Presiona la herida con un paño limpio, sin soltar.",
      "Si el paño se empapa, pon otro encima y sigue presionando.",
      "Mantén a la persona abrigada y acostada.",
      "Llama al 106 si el sangrado no se detiene.",
    ],
    "Si el sangrado es abundante, sale a chorros o no se detiene tras 10 minutos de presión.",
    [
      "Retirar el paño empapado para mirar la herida.",
      "Sacar objetos clavados en la herida.",
    ],
  ],
  [
    "convulsiones",
    "Convulsiones",
    "Movimientos bruscos e involuntarios",
    [
      "Aleja objetos con los que pueda golpearse.",
      "Protege su cabeza con algo blando.",
      "Cuando terminen los movimientos, ponla de lado.",
      "Quédate a su lado hasta que se recupere por completo.",
    ],
    "Si la convulsión dura más de 5 minutos, se repite, o es la primera vez que le ocurre.",
    [
      "Sujetarla o intentar detener los movimientos.",
      "Poner objetos o los dedos en su boca.",
    ],
  ],
  [
    "desmayo",
    "Desmayo",
    "Pierde el conocimiento por un momento",
    [
      "Acuéstala boca arriba.",
      "Eleva sus piernas unos 30 cm.",
      "Afloja la ropa ajustada y busca aire fresco.",
      "Cuando despierte, deja que se incorpore despacio.",
    ],
    "Si no recupera el conocimiento en un minuto, no respira con normalidad o se golpeó la cabeza.",
    ["Darle agua o comida mientras está inconsciente.", "Levantarla de golpe."],
  ],
  [
    "fracturas",
    "Fracturas",
    "Dolor intenso, deformidad o no puede mover",
    [
      "No muevas la zona lesionada.",
      "Inmovilízala con algo rígido, sin intentar enderezarla.",
      "Aplica frío envuelto en un paño.",
      "Lleva a la persona a un centro de salud.",
    ],
    "Si el hueso está expuesto, hay mucho sangrado o sospechas lesión en cuello o espalda.",
    [
      "Intentar acomodar el hueso.",
      "Mover a la persona si sospechas lesión en la columna.",
    ],
  ],
  [
    "intoxicacion",
    "Intoxicación",
    "Tragó, inhaló o tocó una sustancia tóxica",
    [
      "Aléjala de la sustancia y busca aire fresco.",
      "Identifica qué fue, cuánto y hace cuánto tiempo.",
      "Guarda el envase para mostrarlo.",
      "Llama al 106 o a la línea 113 para recibir indicaciones.",
    ],
    "Si tiene dificultad para respirar, convulsiona, está somnolienta o tragó un producto corrosivo.",
    ["Provocar el vómito.", "Darle leche, aceite u otros remedios caseros."],
  ],
];
export const PET_GUIDES: GuideRow[] = [
  [
    "mascota-golpe-de-calor",
    "Golpe de calor",
    "Jadeo intenso, babeo, debilidad",
    [
      "Llévala a la sombra o a un lugar fresco.",
      "Moja su cuerpo con agua fresca, no helada.",
      "Ofrécele agua en pequeñas cantidades.",
      "Ve al veterinario aunque parezca recuperarse.",
    ],
    "Siempre. El golpe de calor puede dañar órganos aunque tu mascota parezca estar mejor.",
    [
      "Usar agua helada o hielo.",
      "Dejarla cubierta con toallas mojadas por mucho tiempo.",
    ],
  ],
  [
    "mascota-intoxicacion",
    "Intoxicación",
    "Comió veneno, medicinas o alimentos tóxicos",
    [
      "Aleja el producto y guarda el envase.",
      "No le provoques el vómito sin indicación veterinaria.",
      "Llama a la veterinaria y di qué comió y hace cuánto.",
      "Trasládala de inmediato.",
    ],
    "Siempre, de inmediato. Llama mientras vas en camino.",
    ["Darle leche, aceite o sal.", "Esperar a que aparezcan síntomas."],
  ],
  [
    "mascota-atropello",
    "Atropello o caída",
    "Golpe fuerte, cojea o no se levanta",
    [
      "Acércate con calma: puede morder por dolor.",
      "Muévela sobre una manta o tabla, sin doblar su columna.",
      "Presiona las heridas con un paño limpio.",
      "Ve directo a una veterinaria 24 horas.",
    ],
    "Siempre. Puede tener lesiones internas aunque no se vean.",
    [
      "Levantarla de las patas o del cuello.",
      "Darle analgésicos para personas.",
    ],
  ],
  [
    "mascota-atoro",
    "Atoro",
    "Se ahoga, tose o se toca la boca",
    [
      "Abre su boca y mira si ves el objeto.",
      "Retíralo solo si es fácil; no metas los dedos a ciegas.",
      "Si no respira o pierde el conocimiento, ve de inmediato a la veterinaria más cercana.",
    ],
    "Si no logras retirar el objeto o le cuesta respirar.",
    [
      "Jalar hilos o cuerdas que salen de su boca.",
      "Meter los dedos a ciegas.",
    ],
  ],
];
/**
 * Registro de instituciones (/registrar). Apagado por defecto: mientras no haya quién revise las solicitudes,
 * no se muestran los enlaces ni el formulario, y la página dice que aún no está disponible.
 */
export const REGISTRO_ACTIVO = process.env.NEXT_PUBLIC_REGISTRO_INSTITUCIONES === "true";

/**
 * Reportar un dato incorrecto (/reportar). Apagado por defecto: mientras el formulario no envíe a ningún
 * lado, ofrecerlo haría creer que el aviso nos llega. Se oculta el enlace de la ficha y la página lo dice.
 */
export const REPORTES_ACTIVO = process.env.NEXT_PUBLIC_REPORTE_DATOS === "true";

/** Cómo se presenta cada fuente de datos: en la fila "Fuente" de la ficha y en /sobre-los-datos. */
export interface InfoFuente {
  nombre: string;
  /** Qué lugares y qué datos aporta, y sus límites. */
  aporta: string;
  /** Página pública de la fuente. */
  enlace?: { texto: string; href: string };
  /** Licencia o atribución que pide la fuente, si pide una. */
  licencia?: string;
}

export const FUENTES_DATOS: Record<FuenteDato, InfoFuente> = {
  renipress: {
    nombre: "RENIPRESS (SUSALUD)",
    aporta:
      "Hospitales, clínicas, policlínicos, postas y ambulancias inscritos en SUSALUD: nombre, dirección, teléfono y si atienden las 24 horas. Publicamos solo los establecimientos activos que pueden atender una emergencia.",
    enlace: {
      texto: "RENIPRESS en la Plataforma Nacional de Datos Abiertos",
      href: "https://www.datosabiertos.gob.pe/dataset/registro-nacional-de-entidades-prestadoras-de-servicios-de-salud-renipress",
    },
  },
  cgbvp: {
    nombre: "Cuerpo General de Bomberos (CGBVP)",
    aporta:
      "Compañías de bomberos con su dirección y teléfono. La ubicación en el mapa viene de OpenStreetMap: las compañías que todavía no están ahí no se publican.",
    enlace: { texto: "Comandancias del CGBVP", href: "https://portal.bomberosperu.gob.pe/comandancias-departamentales/" },
  },
  pnp: {
    nombre: "MININTER – Policía Nacional",
    aporta:
      "Comisarías básicas y de Familia con su ubicación, del Programa Presupuestal 0030. El MININTER no publica teléfonos: los pocos que hay vienen de OpenStreetMap.",
    enlace: {
      texto: "Capa de la PNP del MININTER",
      href: "https://seguridadciudadana.mininter.gob.pe/arcgis/rest/services/servicios_ogc/policia_nacional_peru/MapServer",
    },
  },
  osm: {
    nombre: "OpenStreetMap",
    aporta:
      "Veterinarias que la comunidad marcó en el mapa. Muchas no tienen teléfono ni horario, y algunas pueden haber cerrado.",
    enlace: { texto: "Derechos de autor de OpenStreetMap", href: "https://www.openstreetmap.org/copyright" },
    licencia: "© colaboradores de OpenStreetMap, con licencia ODbL.",
  },
  registro: {
    nombre: "Registro de InSafe",
    aporta:
      "Lugares que cargamos a mano, cada uno con la fuente de sus datos: su web oficial o una llamada. Por ahora, veterinarias que atienden las 24 horas en Lima.",
  },
  ejemplo: {
    nombre: "Datos de ejemplo",
    aporta: "Lugares inventados para la versión de prueba. No llames a estos números.",
  },
};

/** Frase que lleva a corregir un dato desde la ficha; vacía si los reportes están apagados. */
export const INVITACION_REPORTE = REPORTES_ACTIVO ? "Si un lugar tiene un dato equivocado, avísanos desde su ficha con «Reportar un dato incorrecto»." : "";

export const FAQS: [string, string][] = [
  [
    "¿Guardan mi ubicación?",
    "No. Tu ubicación se usa solo en tu dispositivo para calcular qué lugares están más cerca, y no se envía ni se guarda en nuestros servidores. El mapa se descarga de un proveedor externo, que puede ver la zona que estás mirando.",
  ],
  [
    "¿Las llamadas a los números de emergencia tienen costo?",
    "No. Los números de emergencia como 105, 106 y 116 son gratuitos desde cualquier teléfono fijo o celular, incluso sin saldo.",
  ],
  [
    "¿De dónde salen los datos?",
    "De registros públicos: establecimientos de salud de RENIPRESS (SUSALUD), comisarías del MININTER y compañías de bomberos del CGBVP, con ubicaciones y teléfonos de OpenStreetMap. Las veterinarias vienen de OpenStreetMap y de un registro que hacemos a mano. Todavía no los verificamos uno por uno, así que pueden estar desactualizados: llama antes de ir. Las cifras de cada fuente están en «Sobre los datos», al pie de la página.",
  ],
  [
    "¿Cómo agrego una institución que no aparece?",
    REGISTRO_ACTIVO
      ? "Desde la página Registrar institución. En esta versión de prueba el formulario todavía no envía datos; cuando el sitio esté en línea verificaremos la información y te avisaremos por correo al publicar la ficha."
      : `Por ahora no recibimos solicitudes de registro. ${INVITACION_REPORTE}`.trim(),
  ],
  [
    "¿Funciona sin internet?",
    "Todavía no. Para ver lugares cercanos y rutas necesitas conexión. Está previsto un modo sin conexión para que los números de emergencia siempre estén a mano.",
  ],
];
export const DEPTS: [string, string, number, number, string][] = [
  ["Lima", "Lima", -12.0464, -77.0428, "01"],
  ["Arequipa", "Arequipa", -16.409, -71.5375, "054"],
  ["Cusco", "Cusco", -13.5319, -71.9675, "084"],
  ["La Libertad", "Trujillo", -8.1116, -79.0288, "044"],
  ["Piura", "Piura", -5.1945, -80.6328, "073"],
  ["Lambayeque", "Chiclayo", -6.7714, -79.8409, "074"],
  ["Junín", "Huancayo", -12.0651, -75.2049, "064"],
  ["Loreto", "Iquitos", -3.7437, -73.2516, "065"],
  ["Puno", "Puno", -15.8402, -70.0219, "051"],
  ["Ica", "Ica", -14.0678, -75.7286, "056"],
  ["Áncash", "Huaraz", -9.5278, -77.5278, "043"],
  ["San Martín", "Tarapoto", -6.4825, -76.3733, "042"],
];
export const PAGE_SIZE = 10;
export const SHOW_DATA_NOTICE = process.env.NEXT_PUBLIC_AVISO_DATOS !== "false";

/** Dónde se muestra el aviso de datos (components/AvisoDatos.tsx). */
export type LugarAviso = "cerca" | "directorio" | "mascotas" | "ficha";

/**
 * Textos del aviso de datos según su origen (lib/origenDatos.ts):
 * "ejemplo" son lugares inventados; "real", registros públicos que todavía no verificamos.
 */
export const AVISOS_DATOS: Record<"ejemplo" | "real", Record<LugarAviso, string>> = {
  ejemplo: {
    cerca: "Versión de prueba: el mapa es real, pero los lugares, direcciones y teléfonos son datos de ejemplo. No llames a estos números ni te guíes por estos lugares.",
    directorio: "Versión de prueba: estos datos son de ejemplo. La versión final se alimentará de RENIPRESS (SUSALUD), MINSA, CGBVP, PNP y de las solicitudes verificadas.",
    mascotas: "Versión de prueba: las veterinarias, direcciones y teléfonos son datos de ejemplo. No llames a estos números.",
    ficha: "Versión de prueba: los datos de esta ficha son de ejemplo. No llames a este número ni te guíes por esta dirección.",
  },
  real: {
    cerca: "Datos sin verificar: los lugares vienen de registros públicos y pueden estar desactualizados. Llama antes de ir. En una emergencia, llama al 106.",
    directorio: "Datos sin verificar: vienen de registros públicos y pueden estar desactualizados. Llama antes de ir.",
    mascotas: "Datos sin verificar: vienen de registros públicos y pueden estar desactualizados. Llama antes de ir.",
    // AvisoDatos agrega "En una emergencia, llama al…" con el número que corresponde al tipo de lugar (ninguno en veterinarias).
    ficha: "Dato sin verificar: viene de un registro público y puede estar desactualizado. Llama antes de ir.",
  },
};

/** Marcadores de posición para video e ilustraciones de las guías. Apagados hasta que existan los medios reales. */
export const SHOW_MEDIA_PLACEHOLDERS =
  process.env.NEXT_PUBLIC_MEDIA_PLACEHOLDERS === "true";
