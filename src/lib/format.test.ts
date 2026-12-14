import { describe, expect, it } from 'vitest';
import { urlEnMapa } from './format';

describe('urlEnMapa', () => {
  it('marca el lugar por sus coordenadas, sin pedir una ruta', () => {
    const url = urlEnMapa({ lat: -12.0464, lon: -77.042793 });
    expect(url).toBe('https://www.google.com/maps/search/?api=1&query=-12.04640,-77.04279');
    expect(url).not.toContain('/dir/');
    expect(url).not.toContain('origin');
  });
});
