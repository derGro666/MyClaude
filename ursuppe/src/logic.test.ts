import { describe, it, expect } from 'vitest';
import * as L from './logic';
describe('logic', () => {
  it('Mutationsbalken', () => { expect([0,1,2,3,4].map(L.mutThreshold)).toEqual([30,36,43,52,62]); });
  it('Klasse und KP', () => { expect(L.klasse(9)).toBe(1); expect(L.kpLimit(2)).toBe(24); });
  it('Umbau wird mit Klasse billiger', () => { expect(L.buildPrice(20,4,1)).toBeLessThan(L.buildPrice(20,4,0)); });
  it('Wachsen', () => { expect(L.growCost('glied',0)).toBe(8); expect(L.growCost('org',4)).toBe(50); });
  it('Erbgut > 0', () => { expect(L.erbgut(3,1,1,500,5)).toBeGreaterThan(0); expect(L.capMult(9)).toBe(2.5); });
  it('Verlängern wird mit jedem Schritt teurer', () => { expect(L.stepPrice(14, 4, 0, 2)).toBeGreaterThan(L.stepPrice(14, 4, 0, 0)); });
  it('Elite hat 1,6-fache LP, Ebenbürtig Stufe 1 hat 108 LP', () => {
    const n = L.enemyHp(L.enemyBudget(0, 1, 1)); const e = L.enemyHp(L.enemyBudget(0, 1, 1, 1, 1, true));
    expect(Math.round(n)).toBe(108); expect(e / n).toBeCloseTo(1.6, 5);
  });
  it('Gegnerdichte', () => { expect(L.enemyWant(1)).toBe(16); expect(L.enemyWant(6)).toBe(26); });
  it('Wachstum', () => { expect(L.growDmg(10)).toBeCloseTo(1.15, 5); expect(L.growSpeed(40)).toBeCloseTo(1.15, 5); expect(L.growHp(3)).toBe(36); });
  it('canHunt', () => { expect(L.canHunt(10, 6)).toBe(true); expect(L.canHunt(10, 7)).toBe(false); });
  it('Zielvorhalt: stehendes Ziel direkt, bewegtes mit Vorhalt', () => {
    expect(L.leadAngle(0, 0, 100, 0, 0, 0, 400)).toBeCloseTo(0, 5);
    expect(L.leadAngle(0, 0, 100, 0, 0, 100, 400)).toBeGreaterThan(0.05);
  });
  it('Kegel', () => { expect(L.inCone(0, 0.5, 1.22)).toBe(true); expect(L.inCone(0, 2.5, 1.22)).toBe(false); expect(L.inCone(3.0, -3.0, 1.22)).toBe(true); });
  it('Gegner wachsen mit der Zeit, unabhängig von deiner Größe', () => {
    expect(L.enemyBudget(0, 1, 1, 1, 1, false, 10)).toBeGreaterThan(L.enemyBudget(0, 1, 1) * 2);
    expect(L.evoMinutes(99999)).toBe(20);
  });
  it('Ernährungsgewichte verschieben sich zu Fleisch', () => {
    const a = L.dietWeights(0, 0), b = L.dietWeights(0, 10); expect(b[0]).toBeLessThan(a[0]); expect(b[1]).toBeGreaterThan(a[1]);
  });
  it('Erbgut ohne Malus, Überleben zählt', () => { expect(L.erbgut(3, 1, 1, 500, 10)).toBeGreaterThan(L.erbgut(3, 1, 1, 500, 2)); });
  it('Seltenheit: selten erscheint etwa 0,45-mal so oft wie gewöhnlich', () => {
    const w = [L.rarityWeight('c'), L.rarityWeight('s')]; const n = [0, 0]; for (let i = 0; i < 10000; i++) n[L.pickIndex(w, Math.random())]++;
    expect(n[1] / n[0]).toBeGreaterThan(0.37); expect(n[1] / n[0]).toBeLessThan(0.53);
    expect(L.rarityWeight('s', 2)).toBeCloseTo(0.63, 5);
  });
});
