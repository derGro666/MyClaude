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
export const enemyBudget = (kl: number, stufe: number, role: number, zone = 1) =>
  (6 + 4 * kl + 0.5 * stufe) * role * zone;
export const enemyHp = (kp: number) => 20 * kp;
export const erbgut = (stufen: number, bosse: number, kl: number, dna: number, minuten: number, gefahr = 1) => {
  const zf = Math.min(1.25, Math.max(0.5, (kl + 1) / (1 + minuten / 4)));
  return Math.round((5 * stufen + 20 * bosse + 10 * kl + dna / 50) * zf * (1 + 0.2 * (gefahr - 1)));
};
export const capMult = (m: number) => Math.min(2.5, m);
