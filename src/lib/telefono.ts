import { normalize } from './format';

/** Código de larga distancia nacional de cada departamento (sin el 0 inicial). */
const CODIGO_AREA: Record<string, string> = {
  amazonas: '41',
  ancash: '43',
  apurimac: '83',
  arequipa: '54',
  ayacucho: '66',
  cajamarca: '76',
  callao: '1',
  cusco: '84',
  huancavelica: '67',
  huanuco: '62',
  ica: '56',
  junin: '64',
  'la libertad': '44',
  lambayeque: '74',
  lima: '1',
  loreto: '65',
  'madre de dios': '82',
  moquegua: '53',
  pasco: '63',
  piura: '73',
  puno: '51',
  'san martin': '42',
  tacna: '52',
  tumbes: '72',
  ucayali: '61'
};
const CODIGOS_PROVINCIA = new Set(Object.values(CODIGO_AREA).filter((c) => c !== '1'));

const celular = (d: string) => `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}`;
const fijoLima = (d: string) => `(01) ${d.slice(0, 3)}-${d.slice(3)}`;
const fijoProvincia = (codigo: string, d: string) => `(0${codigo}) ${d.slice(0, 3)}-${d.slice(3)}`;

/** Da formato a un solo número, o null si no se reconoce. */
function formatearUno(texto: string, departamento: string): string | null {
  let d = texto.replace(/\D/g, '');
  if (d.length >= 10 && d.startsWith('51')) d = d.slice(2);
  // Celular con el código de área delante por error ("051-996131768").
  if (/^0\d{2}9\d{8}$/.test(d)) d = d.slice(3);
  if (/^9\d{8}$/.test(d)) return celular(d);
  if (/^0?1\d{7}$/.test(d)) return fijoLima(d.slice(-7));

  const conCodigo = /^0?(\d{2})(\d{6})$/.exec(d);
  if (conCodigo && CODIGOS_PROVINCIA.has(conCodigo[1])) return fijoProvincia(conCodigo[1], conCodigo[2]);

  const local = CODIGO_AREA[normalize(departamento).trim()];
  if (/^\d{7}$/.test(d) && local === '1') return fijoLima(d);
  if (/^\d{6}$/.test(d) && local && local !== '1') return fijoProvincia(local, d);
  return null;
}

/**
 * Normaliza un teléfono de una fuente pública al formato de InSafe:
 * fijos de Lima "(01) 418-2200", fijos de provincia "(054) 612-763" y celulares "987 654 321".
 * Si trae varios, usa el primero que se reconozca. Devuelve "" si ninguno sirve.
 */
export function normalizarTelefono(texto: string, departamento: string): string {
  const sinAnexo = texto.split(/\b(?:ANEXO|ANX|ANEX)\b/i)[0];
  // " - " con espacios separa números ("427-9161 - 426-9445"); el guion pegado es parte del número.
  for (const parte of sinAnexo.split(/[/;,|]|\s+[YO]\s+|\s+-\s+/i)) {
    const n = formatearUno(parte, departamento);
    if (n) return n;
  }
  return '';
}
