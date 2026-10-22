import { describe, expect, it } from 'vitest';
import {
  capitalizar,
  convertirBasica,
  convertirFamilia,
  departamentoPnp,
  nombreComisaria,
  telefonoCercano,
  telefonosDeOverpass,
  type ComisariaBasica,
  type ComisariaFamilia
} from './pnp';

const CHIMBOTE = { x: -78.583962, y: -9.068087 };
const basica = (cambios: Partial<ComisariaBasica['attributes']> = {}, geometry: ComisariaBasica['geometry'] = CHIMBOTE): ComisariaBasica => ({
  attributes: { departamento: 'ANCASH', distrito: 'CHIMBOTE', comisaria: 'CPNP 21 DE ABRIL', cod_cpnp: '4886', cod_uni: '222214', ...cambios },
  geometry
});

describe('nombres', () => {
  it('pasa los departamentos de la fuente a los de InSafe', () => {
    expect(departamentoPnp('ANCASH')).toBe('Áncash');
    expect(departamentoPnp('SAN MARTIN')).toBe('San Martín');
    expect(departamentoPnp('MADRE DE DIOS')).toBe('Madre de Dios');
    expect(departamentoPnp('NARNIA')).toBeNull();
  });

  it('capitaliza sin subir las palabras cortas', () => {
    expect(capitalizar('UNIDAD VECINAL MIRONES ALTO')).toBe('Unidad Vecinal Mirones Alto');
    expect(capitalizar('SAN MIGUEL-LA MAR')).toBe('San Miguel-La Mar');
    expect(capitalizar('DE LA CRUZ')).toBe('De la Cruz');
  });

  it('arma el nombre de la comisaría', () => {
    expect(nombreComisaria('CPNP 21 DE ABRIL')).toBe('Comisaría PNP 21 de Abril');
    expect(nombreComisaria('CPNP DE FAMILIA IQUITOS')).toBe('Comisaría PNP de Familia Iquitos');
    expect(nombreComisaria('CPNP LA LEGUA')).toBe('Comisaría PNP La Legua');
    expect(nombreComisaria('CPNP FAMILIA DEL MINISTERIO DE LA MUJER')).toBe('Comisaría PNP Familia del Ministerio de la Mujer');
  });
});

describe('teléfonos de OSM', () => {
  const osm = telefonosDeOverpass([
    { lat: -9.06809, lon: -78.58396, tags: { name: 'Comisaría PNP 21 de Abril', phone: '+51 43 321111' } },
    { lat: -9.0681, lon: -78.584, tags: { name: 'Serenazgo de Chimbote', phone: '+51 43 999999' } },
    { center: { lat: -9.2, lon: -78.6 }, tags: { name: 'Comisaría lejana', 'contact:phone': '043 222222' } },
    { lat: -9.07, lon: -78.58, tags: { name: 'Sin teléfono' } }
  ]);

  it('deja solo estaciones con teléfono que sean comisarías', () => {
    expect(osm.map((t) => t.nombre)).toEqual(['Comisaría PNP 21 de Abril', 'Comisaría lejana']);
  });

  it('usa el teléfono solo si la estación está a menos de 50 m', () => {
    expect(telefonoCercano({ lat: -9.068087, lon: -78.583962 }, osm)).toBe('+51 43 321111');
    expect(telefonoCercano({ lat: -9.1, lon: -78.6 }, osm)).toBe('');
  });
});

describe('convertir', () => {
  it('arma una comisaría básica con su teléfono de OSM', () => {
    const osm = telefonosDeOverpass([{ lat: CHIMBOTE.y, lon: CHIMBOTE.x, tags: { name: 'Comisaría', phone: '+51 43 321111' } }]);
    expect(convertirBasica(basica(), osm)).toEqual({
      lugar: {
        id: 'ancash-c4886',
        type: 'comisaria',
        name: 'Comisaría PNP 21 de Abril',
        open24: false,
        dept: 'Áncash',
        city: 'Chimbote',
        address: '',
        phone: '(043) 321-111',
        lat: CHIMBOTE.y,
        lon: CHIMBOTE.x,
        verified: '',
        fuente: 'pnp'
      }
    });
  });

  it('las de Familia usan el código de unidad', () => {
    const familia: ComisariaFamilia = {
      attributes: { nombdep: 'LORETO', nombdist: 'IQUITOS', comisaria_familia: 'CPNP DE FAMILIA IQUITOS', cod_uni: '217360' },
      geometry: { x: -73.25, y: -3.75 }
    };
    const r = convertirFamilia(familia, []);
    expect('lugar' in r && [r.lugar.id, r.lugar.name, r.lugar.phone]).toEqual(['loreto-f217360', 'Comisaría PNP de Familia Iquitos', '']);
  });

  it('descarta sin coordenadas, sin código o con un departamento desconocido', () => {
    expect(convertirBasica(basica({}, null), [])).toEqual({ descarte: 'sin-coordenadas' });
    expect(convertirBasica(basica({ cod_cpnp: ' ' }), [])).toEqual({ descarte: 'sin-codigo' });
    expect(convertirBasica(basica({ departamento: 'NARNIA' }), [])).toEqual({ descarte: 'departamento-desconocido' });
  });
});
