// Reine Regeln (Startwerte aus Konzept Version 3)
export const KP_BASE = 16;
export const klasse = (gp: number) => Math.floor(gp / 5);
export const kpLimit = (kl: number, plan = 0) => KP_BASE + 4 * kl + plan;
export const mutThreshold = (n: number) => Math.round(30 * Math.pow(1.2, n));
export const growCost = (kind: 'glied' | 'org', gp: number) =>
  Math.round((kind === 'glied' ? 8 : 25) * (1 + 0.25 * gp));
export const BASE = { anhaengen: 20, verzweigen: 35, form: 12, typ: 15, organ: 25, split: 18, laenge: 14, dicke: 14 };
export const STEPS = 4;
export const SPEED_PER_LEN_STEP = 0.025;
export const HP_PER_THICK_STEP = 15;
export const stepPrice = (base: number, kp: number, kl: number, step: number) => Math.round(buildPrice(base, kp, kl) * (1 + 0.35 * step));
export const buildPrice = (base: number, kp: number, kl: number) =>
  Math.round(base * Math.pow(1.15, kp) * Math.pow(0.8, kl));
export const upgradePrice = (buy: number, tier: 2 | 3) => Math.round(buy * (tier === 2 ? 0.6 : 1));
export const copyPrice = (n: number) => 60 * Math.pow(2, n);
export const ROLE_FACTOR = [0.4, 1, 1.5, 2.5];
// Gegnerbudget: (6 + 2,5 × Klasse + 0,6 × (Stufe − 1)) × Rolle × Zone × Gefahr, Elite × 1,6 (nur hier)
// Gegner entwickeln sich mit der Laufzeit (minuten, höchstens 20 wirksam), unabhängig von deiner Größe: wer nicht wächst, wird zu Plankton.
export const EVO_PER_MIN = 1.3;
export const evoMinutes = (sek: number) => Math.min(20, Math.max(0, sek / 60));
export const enemyBudget = (kl: number, stufe: number, role: number, zone = 1, gefahr = 1, elite = false, minuten = 0) =>
  (6 + 1.0 * kl + 0.6 * (stufe - 1) + EVO_PER_MIN * minuten) * role * zone * gefahr * (elite ? 1.6 : 1);
// Deine eigene Kampfstärke im selben Maß (für Beute/Jäger-Vergleiche)
export const playerBudget = (kl: number, stufe: number) => 6 + 2.5 * kl + 0.6 * (stufe - 1);
// Ernährung der Gegner: 0 Pflanzenfresser, 1 Fleischfresser, 2 Allesfresser
export const dietWeights = (zone: number, minuten: number): [number, number, number] => {
  const base: [number, number, number][] = [[55, 25, 20], [40, 32, 28], [25, 40, 35]];
  const b = base[Math.min(2, Math.max(0, zone))]; const sh = Math.min(15, 1.5 * minuten);
  return [Math.max(10, b[0] - sh), b[1] + sh * 0.6, b[2] + sh * 0.4];
};
export const enemyHp = (budget: number) => 18 * budget;
export const enemyContact = (role: number, kl: number, stufe: number, zone = 1, gefahr = 1, minuten = 0) =>
  [3, 8, 11, 16][role] * (1 + 0.05 * kl + 0.06 * minuten) * (1 + 0.08 * (stufe - 1)) * Math.sqrt(zone) * gefahr;
export const enemyShotDmg = (kl: number, stufe: number, gefahr = 1) => 7 * (1 + 0.1 * kl) * (1 + 0.06 * (stufe - 1)) * gefahr;
export const enemyWant = (stufe: number) => Math.round(14 + 2 * stufe);
// Wachstum je Größenpunkt
export const growDmg = (gp: number) => 1 + 0.015 * gp;
export const growHp = (gp: number) => 12 * gp;
export const growSpeed = (gp: number) => 1 + Math.min(0.15, 0.006 * gp);
// Jagd unter Gegnern: Ziel höchstens 60 % des eigenen Budgets
export const canHunt = (hunterBudget: number, preyBudget: number) => preyBudget <= 0.6 * hunterBudget;
// Zielvorhalt: Winkel, unter dem ein Geschoss mit Tempo `speed` ein bewegtes Ziel trifft
export const leadAngle = (sx: number, sy: number, tx: number, ty: number, tvx: number, tvy: number, speed: number) => {
  const dx = tx - sx, dy = ty - sy;
  const a = tvx * tvx + tvy * tvy - speed * speed, b = 2 * (dx * tvx + dy * tvy), c = dx * dx + dy * dy;
  let t = 0;
  if (Math.abs(a) < 1e-6) { if (Math.abs(b) > 1e-6) t = -c / b; }
  else { const d = b * b - 4 * a * c; if (d >= 0) { const r = Math.sqrt(d); const t1 = (-b - r) / (2 * a), t2 = (-b + r) / (2 * a); t = Math.min(...[t1, t2].filter(v => v > 0).concat([Infinity])); if (!isFinite(t)) t = 0; } }
  if (t < 0) t = 0; t = Math.min(t, 1.5);
  return Math.atan2(dy + tvy * t, dx + tvx * t);
};
export const inCone = (facing: number, toTarget: number, half: number) => {
  let d = toTarget - facing; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return Math.abs(d) <= half;
};
// Erbgut: Überleben ist der Antrieb, kein Malus mehr
export const erbgutParts = (stufen: number, bosse: number, kl: number, dna: number, minuten: number, gefahr = 1) => {
  const base = 5 * stufen + 20 * bosse + 10 * kl + dna / 50 + 2 * minuten;
  const g = 1 + 0.2 * (gefahr - 1);
  return { base, g, total: Math.round(base * g) };
};
export const erbgut = (stufen: number, bosse: number, kl: number, dna: number, minuten: number, gefahr = 1) =>
  erbgutParts(stufen, bosse, kl, dna, minuten, gefahr).total;
export const capMult = (m: number) => Math.min(2.5, m);
// Seltenheit: Gewicht gewöhnlich 1, selten 0,45, episch 0,16; Mutagen (Genom) +20 % selten, +35 % episch je Stufe
export const rarityWeight = (r: 'c' | 's' | 'e', mutagen = 0) => r === 'c' ? 1 : r === 's' ? 0.45 * (1 + 0.2 * mutagen) : 0.16 * (1 + 0.35 * mutagen);
export const pickIndex = (w: number[], r: number) => { let t = r * w.reduce((a, b) => a + b, 0), i = 0; while (i < w.length - 1 && t >= w[i]) { t -= w[i]; i++; } return i; };
