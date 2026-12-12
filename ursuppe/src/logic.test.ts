import { describe, it, expect } from 'vitest';
import * as L from './logic';
describe('logic', () => {
  it('Mutationsbalken', () => { expect([0,1,2,3,4].map(L.mutThreshold)).toEqual([30,36,43,52,62]); });
  it('Klasse und KP', () => { expect(L.klasse(9)).toBe(1); expect(L.kpLimit(2)).toBe(24); });
  it('Umbau wird mit Klasse billiger', () => { expect(L.buildPrice(20,4,1)).toBeLessThan(L.buildPrice(20,4,0)); });
  it('Wachsen', () => { expect(L.growCost('glied',0)).toBe(8); expect(L.growCost('org',4)).toBe(50); });
  it('Erbgut > 0 und Zeitfaktor gedeckelt', () => { expect(L.erbgut(3,1,1,500,5)).toBeGreaterThan(0); expect(L.capMult(9)).toBe(2.5); });
  it('Verlängern wird mit jedem Schritt teurer', () => { expect(L.stepPrice(14, 4, 0, 2)).toBeGreaterThan(L.stepPrice(14, 4, 0, 0)); });
});
