import { describe, expect, it } from 'vitest';
import { normalizarTelefono } from './telefono';

describe('normalizarTelefono', () => {
  it('da formato a celulares', () => {
    expect(normalizarTelefono('973267838', 'Madre de Dios')).toBe('973 267 838');
    expect(normalizarTelefono('99-2353088', 'Lima')).toBe('992 353 088');
    expect(normalizarTelefono('+51 987 654 321', 'Lima')).toBe('987 654 321');
    expect(normalizarTelefono('051-996131768', 'Puno')).toBe('996 131 768');
  });

  it('da formato a fijos de Lima con o sin código', () => {
    expect(normalizarTelefono('01-4182200', 'Lima')).toBe('(01) 418-2200');
    expect(normalizarTelefono('(01) 4182200', 'Ica')).toBe('(01) 418-2200');
    expect(normalizarTelefono('4182200', 'Callao')).toBe('(01) 418-2200');
    expect(normalizarTelefono('446-6070', 'Lima')).toBe('(01) 446-6070');
  });

  it('da formato a fijos de provincia con o sin código', () => {
    expect(normalizarTelefono('052-583730', 'Tacna')).toBe('(052) 583-730');
    expect(normalizarTelefono('44272701', 'La Libertad')).toBe('(044) 272-701');
    expect(normalizarTelefono('226070', 'Arequipa')).toBe('(054) 226-070');
  });

  it('usa el primer número que reconoce e ignora anexos', () => {
    expect(normalizarTelefono('4210788 / 999079591', 'Lima')).toBe('(01) 421-0788');
    expect(normalizarTelefono('NO TIENE / 976-930600', 'Piura')).toBe('976 930 600');
    expect(normalizarTelefono('(01) 6124100 Y (044) 604300 ANEXO 4948', 'Lima')).toBe('(01) 612-4100');
    // Así separa los números la API del CGBVP.
    expect(normalizarTelefono('427-9161 - 426-9445', 'Lima')).toBe('(01) 427-9161');
    expect(normalizarTelefono('074-222422 - 074-23-3333', 'Lambayeque')).toBe('(074) 222-422');
  });

  it('devuelve vacío si no hay un número usable', () => {
    for (const t of ['', 'NO TIENE', 'ACTUALIZAR', '0', 'S/N', 'RADIO = 7, 6.770.0 KHZ']) {
      expect(normalizarTelefono(t, 'Lima')).toBe('');
    }
    // 7 dígitos sin código fuera de Lima: no sabemos a dónde llamar.
    expect(normalizarTelefono('4182200', 'Cusco')).toBe('');
    // 6 dígitos en Lima: le falta un dígito.
    expect(normalizarTelefono('226070', 'Lima')).toBe('');
  });
});
