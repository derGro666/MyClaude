// Quelltext der Seite vor dem Spielaufbau merken, damit man sie als Offline-Datei speichern kann
const PAGE_SRC = '<!DOCTYPE html>\n' + document.documentElement.outerHTML;
import Phaser from 'phaser';
import * as L from './logic';
import { ORG, ORGANS, TIERMULT, ALIGNS, MAULS, STATMUTS, ZONES, WORLD_R, Align, rarOf, RAR_NAME, RAR_COL } from './data';

const $ = (id: string) => document.getElementById(id) as HTMLElement;
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
const wrap = (a: number) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

// ---------- Meta (Erbgut, Genom) ----------
interface Meta { erbgut: number; respawn: number; startDna: number; hpLvl: number; dnaLvl: number; gefahrMax: number; kills: Record<string, number>; runs: number; best: number; align: Align; maul: string; gefahr: number; ctrl: string; sens: number; allesOk: boolean; bodyPlan: number; mutagen: number }
const META_KEY = 'ursuppe01';
const defMeta = (): Meta => ({ erbgut: 0, respawn: 0, startDna: 0, hpLvl: 0, dnaLvl: 0, gefahrMax: 1, kills: {}, runs: 0, best: 0, align: 'nah', maul: 'pflanze', allesOk: false, bodyPlan: 0, mutagen: 0, gefahr: 1, sens: 1, ctrl: ('ontouchstart' in window || navigator.maxTouchPoints > 0) ? 'stick' : 'keys' });
let meta: Meta = defMeta();
try { meta = { ...defMeta(), ...JSON.parse(localStorage.getItem(META_KEY) || '{}') }; } catch { /* leer */ }
if (meta.maul === 'alles' && !meta.allesOk) meta.maul = 'pflanze';
const saveMeta = () => { try { localStorage.setItem(META_KEY, JSON.stringify(meta)); } catch { /* ignorieren */ } };

// ---------- Typen ----------
interface Glied { evo?: string; len: number; thick: number; bud: boolean; id: number; parent: number; off: number; dist: number; baseR: number; form: number; typ: number; organ: string | null; tier: number; gp: number; x: number; y: number; ang: number; cd: number }
interface Circ { x: number; y: number; r: number }
interface Enemy { id: number; role: number; elite: boolean; boss: number; x: number; y: number; vx: number; vy: number; ang: number; segs: Circ[]; r: number; kp: number; hp: number; maxhp: number; speed: number; contact: number; shoots: boolean; cdShot: number; cdSpecial: number; cdHit: number; mcd: Record<number, number>; gift: number; giftDps: number; blut: number; blutDps: number; stun: number; flash: number; wander: number; color: number; alert: boolean; dash: number; dashAng: number; bv: boolean; bud: number; bud0: number; mode: string; target: number; retarget: number; acc: number; accT: number; kx: number; ky: number; warn: number; wind: number; lunge: number; lungeAng: number; cdLunge: number; fx: number; fy: number; hasF: boolean; diet: number; st: Record<string, number>; kind: string; owner: number; t2: number; chg: number; killer?: Enemy }
interface Proj { x: number; y: number; vx: number; vy: number; life: number; dmg: number; mine: boolean; gift: number; blut: number; r: number; color: number; pierce?: number; puddle?: boolean; home?: number; boom?: number; st?: string; hits?: number[] }
interface Food { x: number; y: number; t: number; v: number; r: number; a?: number }
const ROLES = ['Beute', 'Ebenbürtig', 'Jäger', 'Titan'];
const ROLEF = L.ROLE_FACTOR;
const ROLECOL = [0x8fd88f, 0xe0905a, 0xe0506a, 0xa860e8];

const S = {
  state: 'menu' as 'menu' | 'play' | 'mut' | 'editor' | 'gabel' | 'bosskarte' | 'end' | 'pause' | 'shop',
  stufe: 1, dna: 0, eaten: 0, stageDna: 0, mutN: 0, mutBar: 0, pendMut: 0, orgBuys: 0,
  body: [] as Glied[], nextId: 1, hp: 100, maxHpBonus: 1, energy: 100, shield: 0, hitT: 0,
  respawns: 0, copies: 0, mods: { speed: 1, dna: 1, dmg: 1, hp: 1 }, mut: {} as Record<string, number>, bonusCopy: 0, glykoCd: 0, algMul: 1, plantMul: 1, meatMul: 1, jagdPlus: 0, bosses: 0, time: 0, kills: 0,
  align: 'nah' as Align, maul: 'alles', gefahr: 1, stageMult: 1, enemyMult: 1, elitePlus: 0,
  x: 0, y: 0, vx: 0, vy: 0, ang: 0, inv: 0, bossAlive: false, bossSpawned: false, sel: 0,
  held: null as null | { key: string; tier: number }, tap: false, strike: 0, won: false, stageClear: false, openMut: false, grace: 0, dnaGrow: 0, dnaOther: 0, zyste: 0, inkCd: 0, adrenal: false,
};
let enemies: Enemy[] = []; let projs: Proj[] = []; let foods: Food[] = []; let nextEid = 1;
let copyPos: { x: number; y: number }[] = [];
let rings: { x: number; y: number; t: number; r: number }[] = [];
let fxs: { x: number; y: number; r: number; t: number; t0: number; col: number }[] = [];
let mines: { x: number; y: number; t: number; owner: number; p: number }[] = [];
let clouds: { x: number; y: number; t: number }[] = [];
const beams = new Map<number, { tgt: number; t: number }>();
let hurtFlash = 0, shakeReq = 0;
let texts: { x: number; y: number; t: number; s: string; color: string }[] = [];
let boostHeld = false; const keys: Record<string, boolean> = {};
const stick = { id: -1, ox: 0, oy: 0, dx: 0, dy: 0, mouse: false }; let aim = { id: -1, x: 0, y: 0, down: false };
let msgT = 0;

// seed Hindernisse
function mulberry(a: number) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const obstacles: Circ[] = []; { const r = mulberry(42); for (let i = 0; i < 90; i++) { const a = r() * 6.283, d = 500 + r() * (WORLD_R - 600); obstacles.push({ x: Math.cos(a) * d, y: Math.sin(a) * d, r: 40 + r() * 70 }); } }

interface Station { kind: 'werk' | 'handel'; x: number; y: number; used: boolean; offers: string[] }
const stations: Station[] = [];
for (const [k, a, d] of [['werk', 0.6, 650], ['werk', 2.8, 1500], ['werk', 4.5, 2300], ['handel', -0.7, 480], ['handel', 1.9, 1250], ['handel', 3.6, 1900], ['handel', 5.3, 2500]] as [string, number, number][]) stations.push({ kind: k as 'werk' | 'handel', x: Math.cos(a) * d, y: Math.sin(a) * d, used: false, offers: [] });
const STATION_R = 230, USE_R = 120;
let nearSt: Station | null = null;
// ---------- Körper ----------
const gById = (id: number) => S.body.find(g => g.id === id)!;
const totalGP = () => S.body.reduce((s, g) => s + g.gp, 0) + 3 * S.orgBuys;
const klasse = () => L.klasse(totalGP());
const orgScale = () => 1 + 0.05 * 3 * S.orgBuys / 3;
const gR = (g: Glied) => (g.baseR + g.gp * 1.2) * orgScale() * g.thick;
const kids = (id: number) => S.body.filter(g => g.parent === id);
function kpNow() { let kp = 0; for (const g of S.body) { kp += 1; if (g.form) kp += g.form === 3 ? 2 : 1; if (g.typ) kp += g.typ >= 3 ? 2 : 1; if (g.parent >= 0 && !g.bud) { const sib = kids(g.parent).filter(k => !k.bud); if (sib[0] !== g) kp += 2; } } return kp; }
const kpMax = () => L.kpLimit(klasse(), 2 * meta.bodyPlan);
const mc = (k: string) => S.mut[k] || 0;
function mkGlied(parent: number, off: number): Glied { const p = S.body.find(g => g.id === parent); const baseR = 9; const g: Glied = { len: 1, thick: 1, bud: false, id: S.nextId++, parent, off, dist: 0, baseR, form: 0, typ: 0, organ: null, tier: 1, gp: 0, x: S.x, y: S.y, ang: Math.PI, cd: 0 }; g.dist = ((p ? gR(p) : 12) + gR(g)) * 0.85; if (p) { g.x = p.x; g.y = p.y; } return g; }
function resetBody(align: Align) {
  S.body = []; S.nextId = 1;
  const head: Glied = { len: 1, thick: 1, bud: false, id: S.nextId++, parent: -1, off: 0, dist: 0, baseR: 12, form: 0, typ: 0, organ: ALIGNS.find(a => a.key === align)!.start, tier: 1, gp: 0, x: 0, y: 0, ang: 0, cd: 0 };
  S.body.push(head); const g2 = mkGlied(head.id, 0); g2.organ = ALIGNS.find(a => a.key === align)!.start2 ?? null; if (g2.organ) g2.tier = 1; S.body.push(g2);
}
const dirAng = (p: Glied) => p.parent < 0 ? p.ang + Math.PI : p.ang;
function layout(dt: number, snap: boolean) {
  const h = S.body[0]; h.x = S.x; h.y = S.y; h.ang = S.ang;
  for (let i = 1; i < S.body.length; i++) {
    const g = S.body[i], p = gById(g.parent); const target = dirAng(p) + g.off;
    g.dist = (gR(p) + gR(g)) * (g.bud ? 0.8 : 0.85 * g.len);
    if (snap) g.ang = target; else g.ang += wrap(target - g.ang) * Math.min(1, dt * 7);
    g.x = p.x + Math.cos(g.ang) * g.dist; g.y = p.y + Math.sin(g.ang) * g.dist;
  }
}
function treeDist(a: Glied, b: Glied) { const anc = (x: Glied) => { const l: number[] = [x.id]; let c = x; while (c.parent >= 0) { c = gById(c.parent); l.push(c.id); } return l; }; const A = anc(a), B = anc(b); for (let i = 0; i < A.length; i++) { const j = B.indexOf(A[i]); if (j >= 0) return i + j; } return 99; }
function neighborsWithOrgan(g: Glied) { if (mc('symb')) { let m = 0; for (const o of S.body) if (o !== g && o.organ && treeDist(g, o) <= 2) m++; return m; } let n = 0; for (const o of S.body) if (o !== g && o.organ && (o.id === g.parent || o.parent === g.id)) n++; return n; }
function groupBonus(cat: string) { const n = S.body.filter(g => g.organ && ORG[g.organ].cat === cat).length; return n >= 4 ? 1.25 : n >= 2 ? 1.1 : 1; }
function pw(g: Glied) { const d = ORG[g.organ!]; const res = L.capMult(1 + (0.25 + 0.1 * mc('reso') + (mc('symb') ? 0.1 : 0)) * Math.min(2, neighborsWithOrgan(g))); return TIERMULT[g.tier] * res * groupBonus(d.cat) * (g.typ === 3 ? 1.15 : 1); }
const dmgMul = () => S.mods.dmg * (S.adrenal ? 1.3 : 1) * (S.tap ? 1.2 : 1) * L.growDmg(totalGP());
const REACH: Record<string, number> = { stachel: 24, haken: 20, sichel: 30, dorn: 8 };
const reachOf = (g: Glied) => (REACH[g.organ!] ?? 0) + (g.tier - 1) * 5 + (g.form === 2 ? 6 : 0);
// ---------- Begleit-Zellen (Nahkampf als Drohnen) ----------
interface Drone { x: number; y: number; ph: number; cd: number; rec: number; cl: number; tgt: number }
const drones = new Map<number, Drone[]>();
const SPIN = new Set(['sichel', 'peitsche', 'phagen']);
const DRONE_KEYS = ['stachel', 'haken', 'sichel', 'kiefer', 'ramm', 'saug', 'zange', 'stoss', 'peitsche', 'phagen'];
const HIT: Record<string, { dmg: number; cd: number; knock: number; heal?: number; stun?: number; stun3?: number; blut3?: number }> = {
  stachel: { dmg: 24, cd: 0.6, knock: 220, blut3: 5 }, kiefer: { dmg: 30, cd: 1.0, knock: 120, heal: 0.3, blut3: 6 },
  ramm: { dmg: 8, cd: 0.45, knock: 260 }, stoss: { dmg: 55, cd: 1.8, knock: 340, stun3: 0.6 }, zange: { dmg: 26, cd: 2.2, knock: 60, stun: 1.0 },
};
const droneCount = (g: Glied) => g.organ === 'phagen' ? (g.tier >= 3 ? 5 : 3) : g.tier + (g.evo === 'todes' ? 1 : 0);
const depthOf = (g: Glied) => { let n = 0; let c: Glied | undefined = g; while (c && c.parent >= 0) { n++; c = gById(c.parent); } return n; };
const droneLeash = (g: Glied) => 130 + 10 * (g.tier - 1); // etwa ein Drittel der Fernkampfreichweite (380)
const droneOrbit = (g: Glied, d: Drone, i: number, n: number, t: number) => {
  const k = g.organ; const spin = SPIN.has(k!); const rad = gR(g) + (k === 'sichel' ? (55 + 10 * g.tier) * (g.evo === 'todes' ? 1.6 : 1) : k === 'peitsche' ? 38 + 8 * Math.min(6, depthOf(g)) : k === 'phagen' ? 30 : 22);
  const a = (spin ? t * (k === 'phagen' ? 6.5 : 5) : t * 2.2) + i * 6.283 / n; d.ph = a; return { x: g.x + Math.cos(a) * rad, y: g.y + Math.sin(a) * rad };
};
function updateDrones(dt: number) {
  const alive = new Set<number>();
  for (const g of S.body) {
    if (!g.organ || !DRONE_KEYS.includes(g.organ)) continue; alive.add(g.id);
    let arr = drones.get(g.id); if (!arr) { arr = []; drones.set(g.id, arr); }
    const cnt = droneCount(g); while (arr.length < cnt) arr.push({ x: g.x, y: g.y, ph: 0, cd: 0, rec: 0, cl: 0, tgt: -1 }); arr.length = cnt;
    const key = g.organ; const pd = pw(g) / TIERMULT[g.tier] * (1 + 0.18 * mc('reiz')); const dmgm = dmgMul(); const formB = g.form === 2 ? 1.25 : 1; const leash = droneLeash(g);
    const heal = (x: number, f: number) => { const add = x * f; const room = maxHp() - S.hp; S.hp += Math.min(room, add); if (g.evo === 'blutsauger' && add > room) S.shield = Math.min(50, S.shield + add - room); };
    arr.forEach((d, i) => {
      d.cd -= dt; d.rec -= dt; const orb = droneOrbit(g, d, i, arr.length, S.time);
      let wx = orb.x, wy = orb.y, speed = 480;
      const active = !S.tap || S.strike > 0;
      const victim = d.tgt >= 0 ? enemies.find(e => e.id === d.tgt && e.hp > 0) : undefined;
      if (SPIN.has(key)) {
        d.x += (wx - d.x) * Math.min(1, dt * 14); d.y += (wy - d.y) * Math.min(1, dt * 14);
        const dm = key === 'sichel' ? 15 : key === 'phagen' ? 9 : 10 + 4 * Math.min(6, depthOf(g)); const cdv = key === 'sichel' ? 0.4 : key === 'phagen' ? 0.35 : 0.5;
        if (active) for (const e of enemies) { const mk = g.id * 10 + i + 1000; const cd = e.mcd[mk] || 0; if (cd > 0) { e.mcd[mk] = cd - dt; continue; } for (const c of circles(e)) if (Math.hypot(c.x - d.x, c.y - d.y) < c.r + 8) { const kd = Math.atan2(e.y - d.y, e.x - d.x); const km = e.boss ? 0.1 : clamp(12 / e.r, 0.2, 1) * (key === 'phagen' ? 80 : 200); hurtEnemy(e, dm * pd * dmgm * formB * (g.evo === 'koenig' ? 1.3 : 1), key === 'phagen' && g.tier >= 3 ? 4 : 0, key === 'sichel' && (g.tier >= 3 || g.evo === 'todes') ? (g.evo === 'todes' ? 6 : 3) : 0, g.evo === 'koenig' ? 0.4 : 0, Math.cos(kd) * km, Math.sin(kd) * km); e.mcd[mk] = cdv; break; } }
        return;
      }
      if (d.cl > 0 && victim) { d.cl -= dt; wx = victim.x; wy = victim.y; d.x += (wx - d.x) * Math.min(1, dt * 12); d.y += (wy - d.y) * Math.min(1, dt * 12);
        if (d.cd <= 0) { const dm = (key === 'saug' ? 5 : 7) * pd * dmgm * formB; hurtEnemy(victim, dm, 0, key === 'haken' ? 5 * pd * (g.tier >= 3 ? 2 : 1) : 0); if (key === 'saug') { applyStatus(victim, 'nass', 3); heal(dm, g.tier >= 3 ? 0.75 : 0.5); } d.cd = key === 'saug' ? 0.25 : 0.5; }
        if (d.cl <= 0) { d.tgt = -1; d.rec = 0.4; } return; }
      d.cl = 0; d.tgt = -1;
      let best: { e: Enemy; c: Circ } | null = null, bd = 1e9;
      if (active && d.rec <= 0) for (const e of enemies) for (const c of circles(e)) { const dh = Math.hypot(c.x - g.x, c.y - g.y) - c.r; if (dh > leash) continue; const dd = Math.hypot(c.x - d.x, c.y - d.y) - (e.mode === 'jagen' && e.target === -1 ? 120 : 0); if (dd < bd) { bd = dd; best = { e, c }; } }
      if (best) {
        wx = best.c.x; wy = best.c.y; speed = 520;
        if (Math.hypot(best.c.x - d.x, best.c.y - d.y) < best.c.r + 8 && d.cd <= 0) {
          const e = best.e; const kd = Math.atan2(e.y - d.y, e.x - d.x), km0 = e.boss ? 0.1 : clamp(12 / e.r, 0.2, 1);
          if (key === 'haken' || key === 'saug') { hurtEnemy(e, 12 * pd * dmgm * formB, 0, key === 'haken' ? 5 * pd : 0); d.cd = 0.5; d.cl = key === 'saug' ? 2 : 1.6; d.tgt = e.id; }
          else { const h = HIT[key]; let dm = h.dmg; if (key === 'ramm') { dm += 0.1 * Math.hypot(S.vx, S.vy); if (g.evo === 'lanze' && boostOn) dm *= 2; }
            const km = km0 * h.knock; hurtEnemy(e, dm * pd * dmgm * formB, 0, g.tier >= 3 && h.blut3 ? h.blut3 : 0, (h.stun ?? 0) + (g.tier >= 3 ? (h.stun3 ?? 0) : 0) + (g.evo === 'lanze' && boostOn ? 0.8 : 0), Math.cos(kd) * km, Math.sin(kd) * km);
            if (h.heal) heal(dm * pd * dmgm, h.heal); d.cd = h.cd; d.rec = 0.3; }
        }
      }
      const dx = wx - d.x, dy = wy - d.y, l = Math.hypot(dx, dy) || 1; const st = Math.min(l, speed * dt); d.x += dx / l * st; d.y += dy / l * st;
      if (d.rec > 0) { d.x += (orb.x - d.x) * Math.min(1, dt * 6); d.y += (orb.y - d.y) * Math.min(1, dt * 6); }
    });
  }
  for (const k of [...drones.keys()]) if (!alive.has(k)) drones.delete(k);
}
const organs = (key: string) => S.body.filter(g => g.organ === key);
function maxHp() { return (100 + L.growHp(totalGP()) + S.body.reduce((a, g) => a + (g.thick - 1) * 4 * L.HP_PER_THICK_STEP, 0) + S.body.reduce((a, g) => a + (g.organ === 'zellw' ? 35 * TIERMULT[g.tier] : 0), 0)) * S.mods.hp * (1 + 0.1 * meta.hpLvl); }
function armor() { let a = 0; for (const g of S.body) { if (g.organ === 'panzer') a += 2 * pw(g); if (g.organ === 'dorn') a += 1.5 * pw(g); if (g.typ === 1) a += 1.5; } a += 2 * mc('zyto'); return a; }
function speedMul() {
  let m = S.mods.speed; for (const g of organs('geissel')) m += 0.12 * pw(g); for (const g of organs('zilien')) m += 0.05 * TIERMULT[g.tier]; for (const g of organs('gasblase')) m += 0.08 * TIERMULT[g.tier]; for (const g of organs('zellw')) m -= 0.03; if (S.adrenal) m += 0.12;
  for (const g of S.body) { if (!g.bud) m += (g.len - 1) * 4 * L.SPEED_PER_LEN_STEP; m -= (g.thick - 1) * 0.16; if (g.typ === 2) m += 0.08; if (g.typ === 1) m -= 0.03; if (g.form === 1) m += 0.04; if (g.form === 3) m += 0.06; }
  return clamp(m, 0.6, 1.8) * L.growSpeed(totalGP());
}
function boostCost() { let c = 25; for (const g of organs('jet')) c -= 4 * pw(g); return Math.max(10, c) * Math.pow(0.9, mc('mito')); }
function mouthR() { let r = gR(S.body[0]) + 8; for (const g of organs('lippe')) r += 8 * TIERMULT[g.tier]; return r * (mc('chemo') ? 1.4 : 1); }
function dnaMul() { let m = S.mods.dna * (1 + 0.05 * meta.dnaLvl) * S.stageMult; for (const g of organs('lippe')) m += 0.1 * TIERMULT[g.tier]; return m; }

// ---------- Hilfen ----------
function say(s: string, t = 2) { $('msg').textContent = s; msgT = t; }
function floatText(x: number, y: number, s: string, color = '#fff') { if (s && texts.length < 40) texts.push({ x, y, t: 1, s, color }); }
function zoneAt(x: number, y: number) { const d = Math.hypot(x, y); return ZONES.find(z => d < z.r) || ZONES[2]; }
const goalDna = () => 120 + 40 * S.stufe;
const isBossStage = () => S.stufe === 3 || S.stufe === 6;
const gefF = () => 1 + 0.15 * (S.gefahr - 1);

// ---------- Gegner ----------
const DIETN = ['Pflanzenfresser', 'Fleischfresser', 'Allesfresser'];
const DIETCOL = [0x6cf06c, 0xff3b3b, 0xffb030];
function pickDiet(role: number, x: number, y: number) {
  const z = ZONES.indexOf(zoneAt(x, y)); const w = L.dietWeights(z, L.evoMinutes(S.time));
  if (role === 0) { w[0] += 40; w[1] *= 0.3; }
  let t = rnd(0, w[0] + w[1] + w[2]), d = 0; while (d < 2 && t > w[d]) { t -= w[d]; d++; } return d;
}
function mkEnemy(role: number, x: number, y: number, elite = false, boss = 0): Enemy {
  const kl = Math.max(0, klasse() - (mc('klein') ? 1 : 0)); const zf = zoneAt(x, y).f; const mn = L.evoMinutes(S.time);
  const B = L.enemyBudget(kl, S.stufe, ROLEF[role], zf, gefF(), elite, mn) * (mc('masse') ? 1.1 : 1);
  let kp = Math.max(2, Math.round(B)); let bud = B;
  let r = 8 + Math.sqrt(kp) * 3 * (role === 3 ? 1.5 : 1);
  let n = clamp(Math.round(kp / 2.2) - 1, 1, 10);
  let hp = L.enemyHp(B);
  let speed = [120, 105, 135, 80][role]; let contact = L.enemyContact(role, kl, S.stufe, zf, gefF(), mn);
  let shoots = role === 2 || elite;
  if (boss === 1) { r = 58; n = 4; kp = 60; bud = 40; hp = 1600 * gefF(); speed = 70; contact = 24 * gefF(); shoots = false; }
  if (boss === 2) { r = 40; n = 9; kp = 90; bud = 50; hp = 3200 * gefF(); speed = 125; contact = 28 * gefF(); shoots = true; }
  const segs: Circ[] = []; for (let i = 0; i < n; i++) segs.push({ x: x - (i + 1) * r * 1.4, y, r: r * (boss ? 0.78 : 0.8) * (1 - i * 0.04) });
  return { id: nextEid++, role, elite, boss, x, y, vx: 0, vy: 0, ang: rnd(0, 6.28), segs, r, kp, hp, maxhp: hp, speed, contact, shoots, cdShot: rnd(1, 3), cdSpecial: rnd(3, 6), cdHit: 0, mcd: {}, gift: 0, giftDps: 0, blut: 0, blutDps: 0, stun: 0, flash: 0, wander: rnd(0, 6.28), color: boss ? 0xff4060 : ROLECOL[role], alert: false, dash: 0, dashAng: 0, bv: false,
    bud, bud0: bud, mode: 'streifen', target: -2, retarget: rnd(0, 0.5), acc: 0, accT: 0.3, kx: 0, ky: 0, warn: 0, wind: 0, lunge: 0, lungeAng: 0, cdLunge: rnd(0, 2), fx: 0, fy: 0, hasF: false, diet: boss ? 1 : pickDiet(role, x, y), st: { nass: 0, brennt: 0, brennD: 0, zer: 0, weak: 0, mark: 0, blind: 0 }, kind: '', owner: -1, t2: rnd(2, 5), chg: 0 };
}
const circles = (e: Enemy): Circ[] => [{ x: e.x, y: e.y, r: e.r }, ...e.segs];
const fxAdd = (x: number, y: number, r: number, col: number, t = 0.3) => { if (fxs.length < 60) fxs.push({ x, y, r, t, t0: t, col }); };
const feedback = () => { if (mc('rueck')) for (const g of S.body) if (g.cd > 0) g.cd *= 0.7; };
function applyStatus(e: Enemy, k: string, dur: number, pw = 0) {
  const st = e.st;
  if (k === 'strom') {
    if (st.nass > 0) { st.nass = 0; e.stun = Math.max(e.stun, 1); hurtEnemy(e, 18); floatText(e.x, e.y - e.r - 20, 'Kurzschluss!', '#8ff'); feedback(); const rr = 60 + 60 * mc('leit'); for (const o of enemies) if (o !== e && Math.hypot(o.x - e.x, o.y - e.y) < rr) o.stun = Math.max(o.stun, 0.5); fxAdd(e.x, e.y, rr, 0x80e0ff); }
    else e.stun = Math.max(e.stun, dur || 0.35);
    return;
  }
  if (k === 'brennt') {
    if (st.nass > 0) { st.nass = 0; floatText(e.x, e.y - e.r - 20, 'Dampfexplosion!', '#fc8'); feedback(); fxAdd(e.x, e.y, 80, 0xffd090); for (const o of enemies) if (Math.hypot(o.x - e.x, o.y - e.y) < 80) hurtEnemy(o, 22); return; }
    st.brennt = Math.max(st.brennt, dur); st.brennD = Math.max(st.brennD, pw); return;
  }
  st[k] = Math.max(st[k] || 0, dur);
}
function hurtEnemy(e: Enemy, dmg: number, gift = 0, blut = 0, stun = 0, kx = 0, ky = 0) {
  if (e.st.zer > 0) dmg *= 1.25; if (e.st.mark > 0) dmg *= 1.15;
  if (e.kind === 'panzer' && L.inCone(e.ang, Math.atan2(S.y - e.y, S.x - e.x), 1.05)) dmg *= 0.3;
  if (mc('crit') && Math.random() < 0.1 * mc('crit')) { dmg *= 2; floatText(e.x, e.y - e.r - 14, 'Volltreffer!', '#ff0'); }
  e.hp -= dmg; e.flash = 0.1; e.alert = true; e.acc += dmg; e.kx += kx; e.ky += ky;
  const dur = 1 + 0.25 * mc('kata');
  if (gift > 0) { e.gift = (5 + (mc('giftm') ? 2 : 0)) * dur; e.giftDps = Math.max(e.giftDps, gift * (mc('giftm') ? 1.6 : 1)); }
  if (blut > 0) { e.blut = 4 * dur; e.blutDps = Math.max(e.blutDps, blut * (1 + 0.4 * mc('wund'))); }
  if (stun > 0) e.stun = Math.max(e.stun, stun);
}
function killEnemy(e: Enemy, by?: Enemy) {
  const full = Math.max(1, Math.ceil(e.kp / 3)); const n = by ? Math.max(1, Math.round(full * 0.5)) : full; const val = e.kp * (e.elite ? 2.2 : 1.2) / full;
  for (let i = 0; i < n; i++) foods.push({ x: e.x + rnd(-e.r, e.r), y: e.y + rnd(-e.r, e.r), t: 2, v: val, r: 5 });
  if (by) {
    // Gegner frisst Gegner: heilt 30 %, wächst um 10 % Budget (höchstens +50 %)
    const nb = Math.min(by.bud0 * 1.5, by.bud * 1.1), f = nb / by.bud, k = Math.sqrt(f);
    by.hp = Math.min(by.maxhp * f, by.hp + 0.3 * by.maxhp); by.maxhp *= f; by.contact *= f; by.bud = nb; by.r *= k; for (const sg of by.segs) sg.r *= k;
    return;
  }
  if (e.elite || e.role === 3 ? Math.random() < (e.elite ? 1 : 0.5) : Math.random() < 0.03) foods.push({ x: e.x, y: e.y, t: 3, v: 1, r: 11 });
  meta.kills[ROLES[e.role]] = (meta.kills[ROLES[e.role]] || 0) + 1; S.kills++; if (mc('jaeger')) addDna(3 * mc('jaeger')); if (mc('blutdurst')) S.hp = Math.min(maxHp(), S.hp + 4);
  rings.push({ x: e.x, y: e.y, t: 0.35, r: e.r });
  if (e.boss) { S.bosses++; S.bossAlive = false; say(e.boss === 1 ? 'Riesenamöbe besiegt!' : 'Tiefsee-Jäger besiegt!', 3); }
  if (e.elite) floatText(e.x, e.y, 'Elite!', '#ff0');
}
function spawnEnemyNearPlayer(dmin = 650, dmax = 950) {
  const a = rnd(0, 6.28), d = rnd(dmin, dmax); const x = S.x + Math.cos(a) * d, y = S.y + Math.sin(a) * d;
  if (Math.hypot(x, y) > WORLD_R - 80) return;
  for (const st of stations) if (Math.hypot(x - st.x, y - st.y) < STATION_R + 150) return;
  const z = ZONES.indexOf(zoneAt(x, y)); const w = [[55, 35, 10, 0], [35, 40, 20, 5], [20, 30, 35, 15]][z];
  w[2] += S.jagdPlus; if (S.stufe < 2) w[2] = Math.min(w[2], 5); if (S.stufe < 3) w[3] = 0;
  let t = rnd(0, w[0] + w[1] + w[2] + w[3]), role = 0; while (role < 3 && t > w[role]) { t -= w[role]; role++; }
  const sp = [['kugel', 1, 8], ['virus', 3, 10], ['qualle', 4, 8], ['panzer', 5, 6], ['kolonie', 5, 4]] as [string, number, number][];
  let roll = rnd(0, 100); for (const [k, from, pc] of sp) { if (S.stufe < from) continue; if (roll < pc) { enemies.push(...mkSpecial(k, x, y)); return; } roll -= pc; }
  const elite = role > 0 && Math.random() < 0.05 + 0.03 * S.elitePlus;
  enemies.push(mkEnemy(role, x, y, elite));
}
const SPECIAL_COL: Record<string, number> = { kugel: 0xd8d040, virus: 0x60ff60, qualle: 0x80d0ff, panzer: 0x9aa0a8, kolonie: 0xb070d0 };
function mkSpecial(kind: string, x: number, y: number): Enemy[] {
  if (kind === 'virus') { const out: Enemy[] = []; for (let i = 0; i < 6; i++) { const e = mkEnemy(0, x + rnd(-40, 40), y + rnd(-40, 40)); e.kind = kind; e.diet = 1; e.speed = 170; e.hp = e.maxhp = e.maxhp * 0.5; e.contact *= 1.5; e.color = SPECIAL_COL[kind]; e.r = Math.max(6, e.r * 0.7); e.segs.length = Math.min(e.segs.length, 1); out.push(e); } return out; }
  const base = ({ kugel: 1, qualle: 1, panzer: 2, kolonie: 3 } as Record<string, number>)[kind];
  const e = mkEnemy(base, x, y); e.kind = kind; e.color = SPECIAL_COL[kind]; e.diet = 2;
  if (kind === 'kugel') { e.speed = 25; e.contact = L.enemyContact(2, klasse(), S.stufe, 1, gefF(), L.evoMinutes(S.time)); e.maxhp = e.hp = L.enemyHp(L.enemyBudget(klasse(), S.stufe, 1, 1, gefF(), false, L.evoMinutes(S.time))); }
  if (kind === 'qualle') e.speed = 70;
  if (kind === 'panzer') { while (e.segs.length < 8) { const l = e.segs[e.segs.length - 1]; e.segs.push({ x: l.x - e.r, y: l.y, r: l.r * 0.96 }); } e.hp = e.maxhp = e.hp * 1.3; }
  if (kind === 'kolonie') { e.speed = 0; e.diet = 2; e.segs.length = Math.min(3, e.segs.length); }
  return [e];
}
function spawnBoss() {
  const kind = S.stufe === 3 ? 1 : 2; const a = rnd(0, 6.28);
  const e = mkEnemy(2, S.x + Math.cos(a) * 520, S.y + Math.sin(a) * 520, false, kind); e.alert = true; enemies.push(e);
  S.bossAlive = true; S.bossSpawned = true; say(kind === 1 ? 'BOSS: Riesenamöbe' : 'BOSS: Tiefsee-Jäger', 3);
}
function enemyShoot(e: Enemy, ang: number, dmg: number, color = 0xff7070) { projs.push({ x: e.x, y: e.y, vx: Math.cos(ang) * 230, vy: Math.sin(ang) * 230, life: 2.6, dmg, mine: false, gift: 0, blut: 0, r: 5, color }); }

// ---------- Spielerschaden ----------
function hurtPlayer(d: number, fx?: number, fy?: number, src?: Enemy) {
  if (S.inv > 0 || S.state !== 'play') return;
  const dodge = Math.min(0.35, organs('flimmer').reduce((a, g) => a + 0.12 * TIERMULT[g.tier], 0)); if (dodge > 0 && Math.random() < dodge) { floatText(S.x, S.y - 30, 'Ausgewichen', '#cfc'); return; }
  if (organs('tinte').length && S.inkCd <= 0) { S.inkCd = 6; clouds.push({ x: S.x, y: S.y, t: 2.5 }); }
  if (mc('glyko') && S.glykoCd <= 0) { S.glykoCd = 10; floatText(S.x, S.y - 30, 'Geblockt', '#8ff'); return; }
  if (mc('narbe') && S.hitT < 1) d *= 0.7;
  if (mc('stpakt')) { d *= 1.15; if (src) hurtEnemy(src, d * 0.4); }
  d = Math.max(d * 0.25, d - armor()); S.hitT = 0; hurtFlash = 0.35; shakeReq = 80;
  if (fx !== undefined && fy !== undefined) { const dx = S.x - fx, dy = S.y - fy, l = Math.hypot(dx, dy) || 1; const kb = Math.pow(0.7, mc('zyto')) * (organs('gasblase').length ? 0.5 : 1); S.vx += dx / l * 140 * kb; S.vy += dy / l * 140 * kb; }
  if (S.shield > 0) { const a = Math.min(S.shield, d); S.shield -= a; d -= a; }
  S.hp -= d;
}

// ---------- Run ----------
function newRun() {
  S.align = meta.align; S.maul = meta.maul; S.gefahr = meta.gefahr;
  S.stufe = 1; S.dna = 60 + meta.startDna; S.eaten = 0; S.stageDna = 0; S.mutN = 0; S.mutBar = 0; S.pendMut = 0; S.orgBuys = 0; S.dnaGrow = 0; S.dnaOther = 0; S.grace = 0;
  S.mods = { speed: 1, dna: 1, dmg: 1, hp: 1 }; S.mut = {}; S.bonusCopy = 0; S.glykoCd = 0; S.copies = 0; S.bosses = 0; S.time = 0; S.kills = 0; S.respawns = meta.respawn; S.won = false; S.held = null; S.tap = false;
  S.x = 0; S.y = 0; S.vx = S.vy = 0; S.ang = 0; resetBody(S.align); layout(0, true);
  S.hp = maxHp(); S.energy = 100; S.shield = 0; S.stageMult = 1; S.enemyMult = 1; S.elitePlus = 0;
  meta.runs++; saveMeta(); startStage();
}
function startStage() {
  enemies = []; projs = []; foods = []; mines = []; clouds = []; fxs = []; S.zyste = 0; if (mc('brut') && S.bonusCopy === 0 && S.copies < 3) { S.copies++; S.bonusCopy = 1; } S.stageDna = 0; S.bossAlive = false; S.bossSpawned = false; S.stageClear = false; S.inv = 1.5;
  S.state = 'play'; $('menu').style.display = 'none'; $('panel').style.display = 'none';
  for (const st of stations) { st.used = false; st.offers = []; }
  say(`Stufe ${S.stufe} – ${isBossStage() ? 'Sammle DNA, dann kommt der Boss' : 'Sammle ' + goalDna() + ' DNA'}${S.stufe === 1 ? '. Der Ring zeigt Händler (gelb) und Werkstätten (grün)' : ''}`, S.stufe === 1 ? 6 : 3);
  for (let i = 0; i < L.enemyWant(S.stufe) * 0.8; i++) spawnEnemyNearPlayer(350, 1300);
}
function addDna(v: number) {
  S.dna += v; S.eaten += v; S.stageDna += v; S.mutBar += v; for (const g of organs('verdau')) S.hp = Math.min(maxHp(), S.hp + 0.4 * TIERMULT[g.tier] * v);
  while (S.mutBar >= L.mutThreshold(S.mutN)) { S.mutBar -= L.mutThreshold(S.mutN); S.mutN++; S.pendMut++; say('Mutation bereit – beim Händler einlösen', 3); }
}

function endRun(win: boolean) {
  S.won = win; S.state = 'end';
  const pr = L.erbgutParts(S.stufe - (win ? 0 : 1), S.bosses, klasse(), S.eaten, S.time / 60, S.gefahr); const eb = pr.total + (win ? 30 : 0);
  meta.erbgut += eb; meta.best = Math.max(meta.best, eb);
  if (win && S.gefahr >= meta.gefahrMax && meta.gefahrMax < 5) meta.gefahrMax = S.gefahr + 1;
  saveMeta();
  card(`<h2>${win ? 'Geschafft! Die Ursuppe ist dein.' : 'Deine Zelle ist vergangen.'}</h2>
  <p>Stufe ${S.stufe}${win ? ' (alle Bosse besiegt)' : ''} · Größe: Klasse ${klasse()} (${totalGP()} Punkte) · ${Math.round(S.eaten)} DNA gefressen · ${S.kills} Gegner besiegt · ${Math.floor(S.time / 60)}:${String(Math.floor(S.time % 60)).padStart(2, '0')} min</p>
  <h3>+${eb} Erbgut</h3><p>Grundwert ${pr.base.toFixed(1)} (Stufen, Bosse, Größe, Gefressenes, Überlebenszeit) · Gefahr ×${pr.g.toFixed(2)}${win ? ' · Siegbonus +30' : ''}</p><p><small>Überleben und Wachsen zählen. Es gibt keinen Malus mehr auf das Erbgut.</small></p>
  <div class="row"><button data-act="menu">Zum Start (Erbgut ausgeben)</button></div>`);
}

// ---------- Menüs ----------
function card(html: string) { $('card').innerHTML = html; $('menu').style.display = 'flex'; }
function hideCard() { $('menu').style.display = 'none'; }
function startMenu() {
  S.state = 'menu';
  const g = (n: string, lvl: number, max: number, cost: number, act: string, d: string) => `<button class="opt" data-act="${act}" ${lvl >= max || meta.erbgut < cost ? 'disabled' : ''}>${n} ${lvl}/${max}<small>${d} · ${lvl >= max ? 'max' : cost + ' Erbgut'}</small></button>`;
  card(`<h1>Ursuppe <small>V0.1</small></h1>
  <p>Erbgut: <b>${meta.erbgut}</b> · Runs: ${meta.runs} · Bestes Erbgut: ${meta.best} · Gefahrenstufe: ${meta.gefahr}/${meta.gefahrMax}</p>
  <h3>Steuerung</h3><div class="row">${[['stick', 'Ziehen (Touch-Stick)', 'Finger ziehen, Stick erscheint unter dem Finger.'], ['tilt', 'Neigen (Gyro)', 'Handy kippen, Nullstellung beim Start. Antippen gibt im Tippen-Modus Schüsse.'], ['keys', 'Tastatur / Maus', 'WASD oder Pfeile. Maustaste halten: Schwimmen zum Mauszeiger, weiter weg = schneller.']].map(c => `<button class="opt ${meta.ctrl === c[0] ? 'on' : ''}" data-act="ctrl" data-v="${c[0]}">${c[1]}<small>${c[2]}</small></button>`).join('')}</div>
  ${meta.ctrl === 'tilt' ? `<div class="row"><label style="flex:1 1 100%">Neigungs-Empfindlichkeit: <b id="sensv">${meta.sens.toFixed(1)}</b>×<br><input type="range" id="sens" min="0.4" max="2.5" step="0.1" value="${meta.sens}" style="width:100%"></label></div>` : ''}
  <h3>Ausrichtung</h3><div class="row">${ALIGNS.map(a => `<button class="opt ${meta.align === a.key ? 'on' : ''}" data-act="align" data-v="${a.key}">${a.name}<small>${a.desc}</small></button>`).join('')}</div>
  <h3>Ernährung</h3><p><small>Gegner erkennst du am Rand: <b style="color:#6cf06c">grün</b> Pflanzenfresser (harmlos), <b style="color:#ff3b3b">rot</b> Fleischfresser (jagen aktiv), <b style="color:#ffb030">orange</b> Allesfresser (greifen an, wenn du nah kommst). Mit der Zeit werden alle stärker, wachse mit!</small></p><div class="row">${MAULS.map(m => { const lk = (m as { locked?: boolean }).locked && !meta.allesOk; return `<button class="opt ${meta.maul === m.key ? 'on' : ''}" data-act="${lk ? 'g_alles' : 'maul'}" data-v="${m.key}" ${lk && meta.erbgut < 80 ? 'disabled' : ''}>${lk ? '🔒 ' : ''}${m.name}<small>${lk ? 'Freischalten: 80 Erbgut. ' : ''}${m.desc}</small></button>`; }).join('')}</div>
  <h3>Gefahrenstufe</h3><div class="row">${[1, 2, 3, 4, 5].map(i => `<button class="${meta.gefahr === i ? 'on' : ''}" data-act="gef" data-v="${i}" ${i > meta.gefahrMax ? 'disabled' : ''}>${i}</button>`).join('')}<small>Stärkere Gegner, mehr Erbgut. Wird durch Siege freigeschaltet.</small></div>
  <h3>Genom</h3><div class="row">
   ${g('Respawn', meta.respawn, 2, 40 * Math.pow(3, meta.respawn), 'g_resp', 'Wiederkehr nach dem Tod')}
   ${g('Startvorrat', meta.startDna, 60, 20 * (1 + meta.startDna / 20), 'g_dna', '+20 DNA zu Beginn')}
   ${g('Zähe Zellen', meta.hpLvl, 5, 15 * (meta.hpLvl + 1), 'g_hp', '+10 % LP')}
   ${g('Fressdrang', meta.dnaLvl, 5, 25 * (meta.dnaLvl + 1), 'g_food', '+5 % DNA')}
   ${g('Körperplan', meta.bodyPlan, 3, 30 * (meta.bodyPlan + 1), 'g_plan', '+2 Körperpunkte je Stufe')}
   ${g('Mutagen', meta.mutagen, 3, 35 * (meta.mutagen + 1), 'g_mut', 'Seltene Organe häufiger')}</div>
  <p><small>Artenbuch: ${Object.entries(meta.kills).map(([k, v]) => k + ' ' + v).join(' · ') || 'noch leer'}</small></p>
  <div class="row"><button data-act="start" style="font-size:20px;padding:14px 26px">Run starten</button><button data-act="saveoff">Spiel herunterladen (.html)</button></div>
  <p><small>Boost gibt es nur mit der Rückstoßdüse (Leertaste oder Boost-Knopf) · Körper umbauen nur an Werkstätten, Organe kaufen bei Händlern (Radar-Ring zeigt die Richtung) · E interagiert · T oder „Modus“: Tippen-Modus (Schüsse und Nahkampf-Ausfall dorthin, wo du tippst) · P Pause.</small></p>`);
}
const rarTag = (k: string) => { const r = rarOf(k); return `<small style="display:inline;color:${RAR_COL[r]}">${RAR_NAME[r]}</small>`; };
function statAllowed(m: typeof STATMUTS[number]) {
  if (m.kind) return false;
  if (m.once && mc(m.key)) return false; if (m.max && mc(m.key) >= m.max) return false;
  if (m.needs === 'melee' && !S.body.some(g => g.organ && ['stachel', 'haken', 'sichel'].includes(g.organ))) return false;
  if (m.needs === 'bolt' && !S.body.some(g => g.organ && ['spuck', 'salve', 'gift'].includes(g.organ))) return false;
  if (m.needs === 'copy' && S.copies < 1) return false; return true;
}
function offerCards() {
  type Card = { kind: 'organ' | 'stat'; key: string; w: number };
  const pool: Card[] = [];
  for (const o of ORGANS) {
    const have = S.body.find(g => g.organ === o.key); if (have && have.tier >= 3) continue;
    const w = organWeight(o); pool.push({ kind: 'organ', key: o.key, w: have ? w * 0.8 : w });
  }
  for (const m of STATMUTS) if (statAllowed(m)) pool.push({ kind: 'stat', key: m.key, w: m.w });
  const out: Card[] = [];
  for (let i = 0; i < 3 && pool.length; i++) { const k = L.pickIndex(pool.map(c => c.w), Math.random()); out.push(pool[k]); pool.splice(k, 1); }
  const keyMax = STATMUTS.filter(m => m.kind === 'key' && mc(m.key)).length >= 2;
  if (S.stufe >= 3 && !keyMax && Math.random() < 0.25) { const ks = STATMUTS.filter(m => m.kind === 'key' && !mc(m.key)); if (ks.length) out[out.length - 1] = { kind: 'stat', key: pick(ks).key, w: 1 }; }
  if (S.stufe >= 2 && Math.random() < 0.25) { const rs = STATMUTS.filter(m => m.kind === 'risk' && (m.key === 'risk' || !mc(m.key))); if (rs.length) out.push({ kind: 'stat', key: pick(rs).key, w: 1 }); }
  return out;
}
function organWeight(o: typeof ORGANS[number]) {
  let w = 1; if (o.tags.includes(S.align)) w = 2; else if (['nah', 'fern', 'zust', 'def'].includes(o.cat) && o.cat !== S.align) w = 0.6;
  const r = rarOf(o.key); if (r === 'e' && S.stufe < 2) return 0; return w * L.rarityWeight(r, meta.mutagen);
}
const shopPrice = (key: string) => Math.round(ORG[key].price * (1 + 0.25 * klasse()) * (mc('ueber') ? 1.2 : 1));
function shopMenu(st: Station) {
  S.state = 'shop';
  if (st.offers.length < 3 + (mc('ueber') ? 1 : 0)) { const pool = ORGANS.map(o => ({ k: o.key, w: organWeight(o) })).filter(c => c.w > 0 && !st.offers.includes(c.k)); while (st.offers.length < 3 + (mc('ueber') ? 1 : 0) && pool.length) { const i = L.pickIndex(pool.map(c => c.w), Math.random()); st.offers.push(pool[i].k); pool.splice(i, 1); } }
  const rows = st.offers.map(k => { const o = ORG[k]; const have = S.body.find(g => g.organ === k); const up = have && have.tier < 3 ? L.upgradePrice(shopPrice(k), (have.tier + 1) as 2 | 3) : 0; const cost = have ? up : shopPrice(k); const dis = (have && have.tier >= 3) || S.dna < cost;
    return `<button class="opt" data-act="buy" data-v="${k}" ${dis ? 'disabled' : ''} style="border-color:#${o.color.toString(16).padStart(6, '0')}"><b>${o.name}</b> ${rarTag(k)} <small style="display:inline">(${o.cat})</small><small>${have ? (have.tier >= 3 ? 'Maximal aufgewertet' : 'Aufwerten auf Stufe ' + (have.tier + 1)) : 'Neu'}: ${o.desc} · <b>${cost} DNA</b></small></button>`; }).join('');
  const evoRows = S.body.filter(g => g.organ && g.tier >= 3 && !g.evo).map(g => ({ g, e: EVOS.find(x => x.from === g.organ && x.ok(g)) })).filter(x => x.e).map(x => `<button class="opt" data-act="evo" data-v="${x.g.id}" ${S.dna < evoPrice() ? 'disabled' : ''} style="border-color:#fd4"><b>★ Evolution: ${x.e!.name}</b> <small style="display:inline;color:#fd4">${ORG[x.g.organ!].name} Stufe III</small><small>${x.e!.desc} · <b>${evoPrice()} DNA</b></small></button>`).join('');
  card(`<h2>Händler</h2><p>DNA: <b>${Math.round(S.dna)}</b> · Neue Organe werden automatisch angesetzt; in der Werkstatt kannst du sie umsortieren.</p><div class="row">${rows}${evoRows}</div>
  <div class="row"><button class="opt" data-act="redeem" ${S.pendMut > 0 ? '' : 'disabled'}>Mutation einlösen<small>${S.pendMut} bereit (Fressen füllt den grünen Balken)</small></button><button data-act="shopclose">Schließen</button></div>`);
}
function mutMenu() {
  S.state = 'mut'; const cards = offerCards();
  card(`<h2>Mutation! <small>(${S.mutN}.)</small></h2><div class="row">${cards.map(c => {
    if (c.kind === 'stat') { const s = STATMUTS.find(x => x.key === c.key)!; return `<button class="opt" data-act="mut" data-k="stat" data-v="${c.key}" ${s.kind === 'risk' ? 'style="border-color:#e44"' : s.kind === 'key' ? 'style="border-color:#fd4"' : ''}><b>${s.risk ? '⚠ ' : s.kind === 'key' ? '🔑 ' : ''}${s.name}</b>${mc(c.key) ? ' <small style="display:inline">(Stapel ' + (mc(c.key) + 1) + ')</small>' : ''}<small>${s.desc}</small></button>`; }
    const o = ORG[c.key]; const have = S.body.find(g => g.organ === c.key);
    return `<button class="opt" data-act="mut" data-k="organ" data-v="${c.key}" style="border-color:#${o.color.toString(16).padStart(6, '0')}"><b>${o.name}</b> ${rarTag(c.key)} <small style="display:inline">(${o.cat})</small><small>${have ? '<b>Aufwerten auf Stufe ' + (have.tier + 1) + '.</b> ' : 'Neu: '}${o.desc}</small></button>`;
  }).join('')}</div><p><small>Angebot gewichtet nach deiner Ausrichtung (${ALIGNS.find(a => a.key === S.align)!.name}).</small></p>`);
}
function placeOrgan(key: string, tier = 1) {
  const have = S.body.find(g => g.organ === key);
  if (have) { have.tier = Math.min(3, have.tier + 1); return; }
  let g = S.body.find(x => !x.organ && x.parent >= 0) || S.body.find(x => !x.organ);
  if (!g) { const last = S.body[S.body.length - 1]; g = mkGlied(last.id, 0); S.body.push(g); }
  g.organ = key; g.tier = tier;
}
function applyMut(kind: string, v: string) {
  if (kind === 'organ') placeOrgan(v);
  else {
    S.mut[v] = (S.mut[v] || 0) + 1;
    if (v === 'hp') { S.mods.hp *= 1.2; S.hp = Math.min(maxHp(), S.hp + 30); }
    else if (v === 'speed') S.mods.speed += 0.08; else if (v === 'dna') S.mods.dna += 0.15; else if (v === 'dmg') S.mods.dmg += 0.12;
    else if (v === 'risk') { S.mods.dmg += 0.45; S.mods.hp *= 0.75; S.hp = Math.min(S.hp, maxHp()); }
    else if (v === 'masse') S.body[0].gp += 5;
    else if (v === 'klein') S.mods.dna -= 0.2;
    else if (v === 'brut' && S.copies < 3) { S.copies++; S.bonusCopy++; }
  }
  S.pendMut = Math.max(0, S.pendMut - 1); hideCard(); S.state = 'play';
}
function bossCard() {
  S.state = 'bosskarte'; const picks: string[] = []; const hi = ORGANS.map(o => o.key).filter(k => rarOf(k) !== 'c'); const lo = ORGANS.map(o => o.key).filter(k => rarOf(k) === 'c');
  while (picks.length < 3) { const k = pick(picks.length < hi.length && picks.length < 2 ? hi : lo); if (!picks.includes(k)) picks.push(k); }
  card(`<h2>Bosskarte</h2><p>Wähle ein Organ (startet auf Stufe II) und erhalte 150 DNA.</p><div class="row">${picks.map(k => { const o = ORG[k]; return `<button class="opt" data-act="boss" data-v="${k}"><b>${o.name}</b> ${rarTag(k)}<small>${o.desc}</small></button>`; }).join('')}</div>`);
}
const GABELN = [
  { v: 'calm', n: 'Ruhiger Strom', d: '25 % weniger Gegner, 10 % weniger DNA' },
  { v: 'risk', n: 'Raubzone', d: '40 % mehr Gegner, mehr Eliten, 30 % mehr DNA' },
  { v: 'bloom', n: 'Algenblüte', d: 'Pflanzen-DNA +40 %, doppelt so viele Algen' },
  { v: 'hunt', n: 'Jagdrevier', d: 'Mehr Jäger (+15 Prozentpunkte), Fleisch ×1,5, eine Elite mehr' },
];
function gabelMenu() {
  S.state = 'gabel'; const two = [...GABELN].sort(() => Math.random() - 0.5).slice(0, 2);
  card(`<h2>Gabelung vor Stufe ${S.stufe}</h2><div class="row">${two.map(o => `<button class="opt" data-act="gab" data-v="${o.v}">${o.n}<small>${o.d}</small></button>`).join('')}</div>`);
}

// ---------- Editor ----------
function openEditor(st: Station) {
  hist = [];
  S.state = 'editor'; S.sel = S.body[1]?.id ?? S.body[0].id; if (!st.used) { st.used = true; S.hp += (maxHp() - S.hp) * 0.6; S.hp = Math.min(S.hp, maxHp()); }
  S.vx = S.vy = 0; S.ang = 0; layout(0, true); hideCard(); $('msg').textContent = ''; $('panel').style.display = 'block'; renderEditor();
}
const price = (base: number) => L.buildPrice(base, kpNow(), klasse());
let etab = 'form';
function preview(g: Glied, k: 'len' | 'thick', v: number) { const o = g[k]; const sp0 = speedMul(), hp0 = maxHp(); g[k] = v; const sp1 = speedMul(), hp1 = maxHp(); g[k] = o; return { sp: Math.round((sp1 - sp0) * 100), hp: Math.round(hp1 - hp0) }; }
function renderEditor() {
  const g = gById(S.sel); const kp = kpNow(), max = kpMax(); const idx = S.body.indexOf(g);
  const b = (act: string, icon: string, label: string, eff: string, cost: number, ok = true, extra = '') => `<button class="eb ${extra}" data-act="${act}" ${(!ok || S.dna < cost) ? 'disabled' : ''}><span class="ei">${icon}</span><b>${label}</b><small>${eff}</small>${cost ? '<i>' + cost + ' DNA</i>' : ''}</button>`;
  const formN = ['rund', 'oval', 'spitz', 'Flosse'], typN = ['Zelle', 'Panzer', 'Muskel', 'Drüse', 'Nerv']; const fKp = (f: number) => f ? (f === 3 ? 2 : 1) : 0, tKp = (t: number) => t ? (t >= 3 ? 2 : 1) : 0;
  const hasOrgInSub = (id: number): boolean => { const x = gById(id); return !!x.organ || kids(id).some(k => hasOrgInSub(k.id)); };
  const od = g.organ ? ORG[g.organ] : null;
  const upCost = od && g.tier < 3 ? L.upgradePrice(od.price, (g.tier + 1) as 2 | 3) : 0;
  const siblings = kids(g.id).filter(k => !k.bud).length; const budCount = kids(g.id).filter(k => k.bud).length;
  const baseNew = siblings === 0 ? L.BASE.anhaengen : L.BASE.verzweigen; const kpAdd = siblings === 0 ? 1 : 3;
  const lenStep = Math.round((g.len - 1) / 0.25), thStep = Math.round((g.thick - 1) / 0.25);
  const cL = L.stepPrice(L.BASE.laenge, kp, klasse(), lenStep), cT = L.stepPrice(L.BASE.dicke, kp, klasse(), thStep);
  const pl = preview(g, 'len', g.len + 0.25), pt = preview(g, 'thick', g.thick + 0.25);
  const refund = Math.round(0.5 * L.buildPrice(L.BASE.anhaengen, Math.max(0, kp - 1), klasse()));
  const sockets = S.body.length, used = S.body.filter(x => x.organ).length;
  const spPct = Math.round(speedMul() * 100);
  const gp0 = totalGP(); const gpv = (n: number) => `+${n} GP: Schaden +${((L.growDmg(gp0 + n) / L.growDmg(gp0) - 1) * 100).toFixed(1)} %, Leben +${L.growHp(n)}, Tempo +${((L.growSpeed(gp0 + n) / L.growSpeed(gp0) - 1) * 100).toFixed(1)} %`;
  const tabs = [['form', 'Form'], ['organ', 'Organe'], ['groesse', 'Größe']].map(t => `<button class="tab ${etab === t[0] ? 'on' : ''}" data-act="tab" data-v="${t[0]}">${t[1]}</button>`).join('');
  let content = '';
  if (etab === 'form') {
    content = `<div class="eg">
    ${b('lenp', '↔', 'Verlängern', `Tempo ${pl.sp >= 0 ? '+' : ''}${pl.sp} % · Länge ${g.len.toFixed(2)}×`, cL, g.parent >= 0 && !g.bud && lenStep < L.STEPS)}
    ${b('thickp', '⬤', 'Verdicken', `Leben +${pt.hp} · Tempo ${pt.sp} % · Dicke ${g.thick.toFixed(2)}×`, cT, thStep < L.STEPS)}
    ${b('split', '⑂', 'Splitten', `+1 Sockel (Knospe) · hier ${budCount}/2`, price(L.BASE.split), budCount < 2 && !g.bud && kp + 1 <= max && S.body.length < 26)}
    ${b('add', '＋', siblings ? 'Verzweigen' : 'Glied anhängen', siblings ? 'Neuer Ast, +1 Sockel, +3 KP' : 'Kette verlängern, +1 Sockel, +1 KP', price(baseNew), !g.bud && kp + kpAdd <= max && S.body.length < 26)}
    </div><div class="eg">
    ${b('lenm', '⇥', 'Kürzen', 'Schritt zurück, halbe Rückzahlung', 0, g.parent >= 0 && !g.bud && lenStep > 0)}
    ${b('thickm', '○', 'Verdünnen', 'Schritt zurück, halbe Rückzahlung', 0, thStep > 0)}
    ${b('form', '◇', 'Form: ' + formN[(g.form + 1) % 4], g.form === 0 ? 'oval: etwas mehr Tempo' : g.form === 1 ? 'spitz: +25 % Begleit-Zellen-Schaden' : g.form === 2 ? 'Flosse: +6 % Tempo, +10 % Drehung, +1 KP' : 'zurück zu rund', price(L.BASE.form), kp + (fKp((g.form + 1) % 4) - fKp(g.form)) <= max && g.parent >= 0 && !g.bud)}
    ${b('typ', '▣', 'Typ: ' + typN[(g.typ + 1) % 5], g.typ === 0 ? 'Panzer: Rüstung, langsamer' : g.typ === 1 ? 'Muskel: mehr Tempo' : g.typ === 2 ? 'Drüse: Organ darauf +15 % Wirkung, +1 KP' : g.typ === 3 ? 'Nerv: Organ darauf lädt 12 % schneller, +1 KP' : 'zurück zur Zelle', price(L.BASE.typ), kp + (tKp((g.typ + 1) % 5) - tKp(g.typ)) <= max && g.parent >= 0 && !g.bud)}
    ${b('del', '✕', 'Entfernen', 'inkl. Knospen, +' + refund + ' DNA zurück', 0, g.parent >= 0 && !hasOrgInSub(g.id))}
    </div>`;
  } else if (etab === 'organ') {
    content = `<div class="eg">
    ${S.held ? b('put', '⤓', 'Organ ablegen', 'In der Hand: ' + ORG[S.held.key].name, 0) : b('take', '⤒', 'Organ aufnehmen', od ? od.name + ' St.' + g.tier + ' verschieben' : 'Dieses Glied hat kein Organ', 0, !!g.organ)}
    ${b('up', '★', 'Organ aufwerten', od ? (g.tier < 3 ? 'Stufe ' + (g.tier + 1) + ': stärker' : 'Maximal') : 'kein Organ', upCost, !!od && g.tier < 3)}
    </div><p><small>Nachbarorgane geben Resonanz (+25 % je Nachbar, max 2). Gleichartige Organe ab 2 und 4 geben Gruppenbonus. Freie Sockel bekommst du durch Splitten und Anhängen.</small></p>`;
  } else {
    content = `<div class="eg">
    ${b('growg', '⤢', 'Glied wachsen', gpv(1) + ' · nur dieses Glied', L.growCost('glied', totalGP()))}
    ${b('growo', '⛶', 'Organismus wachsen', gpv(3) + ' · alles größer', L.growCost('org', totalGP()))}
    ${b('copy', '❖', 'Kopie kaufen', S.copies + '/3, kopiert Angriffe zu 50 %', L.copyPrice(S.copies), S.copies < 3)}
    </div><p><small>Alle 5 Größenpunkte steigt die Klasse: Umbau wird 20 % billiger, die KP-Grenze wächst, Gegner werden komplexer.</small></p>`;
  }
  $('panel').innerHTML = `<div class="es"><span>Tempo <b>${spPct} %</b></span><span>Leben <b>${Math.round(maxHp())}</b></span><span>Sockel <b>${used}/${sockets}</b></span><span>KP <b>${kp}/${max}</b></span><span>Größe <b>${totalGP()}</b> (Kl. ${klasse()})</span><span>DNA <b>${Math.round(S.dna)}</b></span>${S.held ? '<span style="color:#fd4">Hand: ' + ORG[S.held.key].name + '</span>' : ''}</div>
  <div class="et"><div class="tabs">${tabs}<button data-act="undo" ${hist.length ? '' : 'disabled'} title="Letzten Schritt zurück, volle Erstattung">↶ Zurück${hist.length ? ' (' + hist.length + ')' : ''}</button><button data-act="undoall" ${hist.length ? '' : 'disabled'} title="Alles seit dem Öffnen zurück, volle Erstattung">⟲ Alles zurücksetzen</button></div><small>Glied ${idx + 1}${g.parent < 0 ? ' (Kopf)' : g.bud ? ' (Knospe)' : ''} · ${formN[g.form]} · ${typN[g.typ]} · ${od ? od.name + ' St.' + g.tier : 'Sockel frei'} <i style="opacity:.7">– Glied im Bild antippen</i></small></div>
  ${content}
  <div class="row"><button data-act="done" ${S.held ? 'disabled' : ''} style="background:#2a7a5a">Werkstatt verlassen</button></div>`;
}
interface Snap { body: Glied[]; dna: number; orgBuys: number; copies: number; held: { key: string; tier: number } | null; hp: number; nextId: number; sel: number; dg: number; dO: number }
let hist: Snap[] = [];
const snap = (): Snap => ({ body: JSON.parse(JSON.stringify(S.body)), dna: S.dna, orgBuys: S.orgBuys, copies: S.copies, held: S.held ? { ...S.held } : null, hp: S.hp, nextId: S.nextId, sel: S.sel, dg: S.dnaGrow, dO: S.dnaOther });
function restore(sn: Snap) { S.body = JSON.parse(JSON.stringify(sn.body)); S.dna = sn.dna; S.orgBuys = sn.orgBuys; S.copies = sn.copies; S.held = sn.held ? { ...sn.held } : null; S.hp = sn.hp; S.nextId = sn.nextId; S.sel = sn.sel; S.dnaGrow = sn.dg; S.dnaOther = sn.dO; copyPos = []; layout(0, true); }
function editorAct(act: string, v?: string) {
  if (act === 'undo') { const sn = hist.pop(); if (sn) restore(sn); renderEditor(); return; }
  if (act === 'undoall') { if (hist.length) { restore(hist[0]); hist = []; } renderEditor(); return; }
  if (act === 'tab' || act === 'done') { editorActInner(act, v); return; }
  const before = snap(), key = JSON.stringify(before);
  editorActInner(act, v);
  if (S.state === 'editor' && JSON.stringify(snap()) !== key) hist.push(before);
  renderEditor();
}
function editorActInner(act: string, v?: string) {
  const g = gById(S.sel); const kp = kpNow();
  const spend = (c: number, grow = false) => { S.dna -= c; if (grow) S.dnaGrow += c; else S.dnaOther += c; };
  const refund = (x: number) => { S.dna += x; S.dnaOther = Math.max(0, S.dnaOther - x); };
  if (act === 'tab') { etab = v || etab; renderEditor(); return; }
  if (act === 'lenp') { const st = Math.round((g.len - 1) / 0.25); const c = L.stepPrice(L.BASE.laenge, kp, klasse(), st); if (S.dna < c || st >= L.STEPS) return; spend(c); g.len += 0.25; }
  else if (act === 'lenm') { const st = Math.round((g.len - 1) / 0.25); if (st <= 0) return; refund(Math.round(0.5 * L.stepPrice(L.BASE.laenge, kp, klasse(), st - 1))); g.len -= 0.25; }
  else if (act === 'thickp') { const st = Math.round((g.thick - 1) / 0.25); const c = L.stepPrice(L.BASE.dicke, kp, klasse(), st); if (S.dna < c || st >= L.STEPS) return; spend(c); g.thick += 0.25; const hp0 = maxHp(); S.hp = Math.min(hp0, S.hp + L.HP_PER_THICK_STEP); }
  else if (act === 'thickm') { const st = Math.round((g.thick - 1) / 0.25); if (st <= 0) return; refund(Math.round(0.5 * L.stepPrice(L.BASE.dicke, kp, klasse(), st - 1))); g.thick -= 0.25; S.hp = Math.min(S.hp, maxHp()); }
  else if (act === 'split') { const c = price(L.BASE.split); if (S.dna < c || kids(g.id).filter(k => k.bud).length >= 2 || g.bud) return; spend(c); const n = mkGlied(g.id, kids(g.id).filter(k => k.bud).length === 0 ? 1.2 : -1.2); n.bud = true; n.baseR = 6; S.body.push(n); layout(0, true); }
  else if (act === 'add') { const sib = kids(g.id).length; const c = price(sib ? L.BASE.verzweigen : L.BASE.anhaengen); const off = sib === 0 ? 0 : (sib % 2 ? 0.9 : -0.9); if (S.dna < c) return; spend(c); const n = mkGlied(g.id, off); S.body.push(n); S.sel = n.id; layout(0, true); }
  else if (act === 'form') { const c = price(L.BASE.form); if (S.dna < c) return; spend(c); g.form = (g.form + 1) % 4; }
  else if (act === 'typ') { const c = price(L.BASE.typ); if (S.dna < c) return; spend(c); g.typ = (g.typ + 1) % 5; }
  else if (act === 'growg') { const c = L.growCost('glied', totalGP()); if (S.dna < c) return; spend(c, true); g.gp++; }
  else if (act === 'growo') { const c = L.growCost('org', totalGP()); if (S.dna < c) return; spend(c, true); S.orgBuys++; }
  else if (act === 'del') { const refundDel = Math.round(0.5 * L.buildPrice(L.BASE.anhaengen, Math.max(0, kp - 1), klasse())); const rm = new Set<number>(); const walk = (id: number) => { rm.add(id); kids(id).forEach(k => walk(k.id)); }; walk(g.id); S.body = S.body.filter(x => !rm.has(x.id)); refund(refundDel); S.sel = g.parent; }
  else if (act === 'take') { S.held = { key: g.organ!, tier: g.tier }; g.organ = null; }
  else if (act === 'put') { const old = g.organ ? { key: g.organ, tier: g.tier } : null; g.organ = S.held!.key; g.tier = S.held!.tier; S.held = old; }
  else if (act === 'up') { const o = ORG[g.organ!]; const c = L.upgradePrice(o.price, (g.tier + 1) as 2 | 3); if (S.dna < c) return; spend(c); g.tier++; }
  else if (act === 'copy') { const c = L.copyPrice(S.copies); if (S.dna < c || S.copies >= 3) return; spend(c); S.copies++; copyPos = []; }
  else if (act === 'done') { S.hp = Math.min(S.hp, maxHp()); $('panel').style.display = 'none'; S.state = 'play'; S.inv = 1; return; }
  layout(0, true); renderEditor();
}
function nextStageFlow() {
  if (S.bonusCopy > 0 && mc('brut')) { S.copies = Math.max(0, S.copies - S.bonusCopy); S.bonusCopy = 0; }
  if (mc('speicher')) { const g = Math.min(40 * mc('speicher'), 0.1 * mc('speicher') * S.dna); S.dna += g; }
  S.stufe++; S.stageMult = 1; S.enemyMult = 1; S.elitePlus = 0; S.algMul = 1; S.plantMul = 1; S.meatMul = 1; S.jagdPlus = 0;
  if (!isBossStage() && S.stufe !== 4 && S.stufe <= 6) { gabelMenu(); } else startStage();
}

// ---------- Kippsteuerung ----------
const tilt = { on: false, got: false, b: 0, g: 0, b0: 0, g0: 0 };
function calibrate() { tilt.b0 = tilt.b; tilt.g0 = tilt.g; }
function initTilt() {
  if (meta.ctrl !== 'tilt' || tilt.on) return;
  const DO = (window as unknown as { DeviceOrientationEvent?: { requestPermission?: () => Promise<string> } }).DeviceOrientationEvent;
  const start = () => { tilt.on = true; window.addEventListener('deviceorientation', e => { if (e.beta === null || e.gamma === null) return; tilt.b = e.beta; tilt.g = e.gamma; if (!tilt.got) { tilt.got = true; calibrate(); } }); setTimeout(() => { if (!tilt.got) { meta.ctrl = 'stick'; say('Neigungssensor nicht verfügbar (im Artifact-Fenster oft gesperrt). Es gilt der Touch-Stick.', 5); } }, 2500); };
  if (DO && typeof DO.requestPermission === 'function') DO.requestPermission().then(r => { if (r === 'granted') start(); else { meta.ctrl = 'stick'; say('Sensor-Erlaubnis abgelehnt. Touch-Stick aktiv.', 4); } }).catch(() => { meta.ctrl = 'stick'; });
  else start();
}
function tiltVec() {
  let db = tilt.b - tilt.b0, dg = tilt.g - tilt.g0; const a = ((screen.orientation && screen.orientation.angle) || 0);
  let x = dg, y = db; if (a === 90) { x = db; y = -dg; } else if (a === 270 || a === -90) { x = -db; y = dg; } else if (a === 180) { x = -dg; y = -db; }
  const f = (v: number) => { const m = Math.abs(v); if (m < 3) return 0; return Math.sign(v) * Math.min(1, (m - 3) / (18 / meta.sens)); };
  return { dx: f(x), dy: f(y) };
}
// ---------- Eingabe ----------
function dirInput() {
  const bd = (window as unknown as { __botDir?: { dx: number; dy: number } }).__botDir; if (bd) return bd;
  let dx = 0, dy = 0;
  if (keys['a'] || keys['arrowleft']) dx -= 1; if (keys['d'] || keys['arrowright']) dx += 1;
  if (keys['w'] || keys['arrowup']) dy -= 1; if (keys['s'] || keys['arrowdown']) dy += 1;
  if (meta.ctrl === 'tilt' && tilt.got) { const t = tiltVec(); dx += t.dx; dy += t.dy; }
  if (stick.id >= 0) { const l = Math.hypot(stick.dx, stick.dy); const dz = stick.mouse ? 18 : 8, rg = stick.mouse ? 140 : 45; if (l > dz) { const k = Math.min(1, (l - dz) / rg); dx += stick.dx / l * k; dy += stick.dy / l * k; } }
  const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; } return { dx, dy };
}

// ---------- Simulation ----------
function nearestEnemyCirc(x: number, y: number, range: number) {
  let best: { e: Enemy; c: Circ; d: number } | null = null; let bs = 1e9;
  for (const e of enemies) { const bonus = e.mode === 'jagen' && e.target === -1 ? 150 : 0; for (const c of circles(e)) { const d = Math.hypot(c.x - x, c.y - y) - c.r; if (d < range && d - bonus < bs) { bs = d - bonus; best = { e, c, d }; } } }
  return best;
}
function chooseTarget(e: Enemy, dp: number, pBud: number) {
  e.mode = 'streifen'; e.target = -2; e.hasF = false;
  if (e.st.blind > 0 && !e.boss) return;
  if (e.kind === 'kugel' || e.kind === 'kolonie') return;
  if (e.boss) { e.mode = 'jagen'; e.target = -1; return; }
  const weak = e.bud < 0.6 * pBud; // du bist deutlich stärker: sie fürchten dich
  // Pflanzenfresser: friedlich, fliehen; nur große verteidigen sich, wenn du sie angreifst
  if (e.diet === 0) {
    if (e.alert && e.role >= 2 && !weak && dp < 900) { e.mode = 'jagen'; e.target = -1; return; }
    if (dp < 300) { e.mode = 'fliehen'; e.target = -1; return; }
  } else if ((e.role === 0 || weak) && dp < 260) { e.mode = 'fliehen'; e.target = -1; return; }
  for (const o of enemies) if (o !== e && o.hp > 0 && o.role >= 1 && o.diet !== 0 && L.canHunt(o.bud, e.bud) && Math.hypot(o.x - e.x, o.y - e.y) < 200) { e.mode = 'fliehen'; e.target = o.id; return; }
  if (e.diet === 1) {
    // Fleischfresser jagen aktiv: dich und kleinere Gegner
    const huntR = (e.role === 3 ? 900 : e.role === 2 ? 800 : 650) * (e.role === 0 ? 0.6 : 1);
    if (!weak && (e.alert ? dp < 1400 : dp < huntR)) { e.alert = true; e.mode = 'jagen'; e.target = -1; return; }
    e.alert = false;
    let best: Enemy | null = null, bd = 450;
    for (const o of enemies) if (o !== e && o.hp > 0 && !o.boss && o.kind !== 'kugel' && o.kind !== 'kolonie' && L.canHunt(e.bud, o.bud)) { const d = Math.hypot(o.x - e.x, o.y - e.y); if (d < bd) { bd = d; best = o; } }
    if (best) { e.mode = 'jagen'; e.target = best.id; return; }
    return; // streift mit Neigung zu dir (siehe Bewegung)
  }
  if (e.diet === 2 && e.role >= 1) {
    // Allesfresser: greifen an, wenn du ihnen vor die Nase kommst
    const aggro = e.role === 2 ? 600 : e.role === 3 ? 450 : 320;
    if (!weak && (e.alert ? dp < 1100 : dp < aggro)) { e.alert = true; e.mode = 'jagen'; e.target = -1; return; }
    e.alert = false;
    let best: Enemy | null = null, bd = 300;
    for (const o of enemies) if (o !== e && o.hp > 0 && !o.boss && o.kind !== 'kugel' && o.kind !== 'kolonie' && L.canHunt(e.bud, o.bud)) { const d = Math.hypot(o.x - e.x, o.y - e.y); if (d < bd) { bd = d; best = o; } }
    if (best) { e.mode = 'jagen'; e.target = best.id; return; }
  }
  if (e.diet !== 1) { let bf = 200; for (const f of foods) if (f.v > 0 && f.t < 2) { const d = Math.hypot(f.x - e.x, f.y - e.y); if (d < bf) { bf = d; e.fx = f.x; e.fy = f.y; e.hasF = true; } } }
}
const bRad = (e: Enemy) => { let m = e.r; for (const sg of e.segs) m = Math.max(m, Math.hypot(sg.x - e.x, sg.y - e.y) + sg.r); return m; };
function shift(e: Enemy, dx: number, dy: number) { e.x += dx; e.y += dy; for (const sg of e.segs) { sg.x += dx; sg.y += dy; } }
function collideAll() {
  const br = enemies.map(bRad); const pm = Math.pow(gR(S.body[0]), 2);
  for (let i = 0; i < enemies.length; i++) {
    const A = enemies[i]; if (A.hp <= 0) continue;
    for (let j = i + 1; j < enemies.length; j++) {
      const B = enemies[j]; if (B.hp <= 0 || (A.boss && B.boss)) continue;
      if (Math.hypot(A.x - B.x, A.y - B.y) > br[i] + br[j]) continue;
      let ov = 0, nx = 0, ny = 0;
      for (const ca of circles(A)) for (const cb of circles(B)) { const dx = ca.x - cb.x, dy = ca.y - cb.y, d = Math.hypot(dx, dy) || 0.01, o = ca.r + cb.r - d; if (o > ov) { ov = o; nx = dx / d; ny = dy / d; } }
      if (ov <= 0) continue;
      const mA = A.boss ? 1e5 : A.r * A.r, mB = B.boss ? 1e5 : B.r * B.r, sA = mB / (mA + mB), mv = ov * 0.6;
      shift(A, nx * mv * sA, ny * mv * sA); shift(B, -nx * mv * (1 - sA), -ny * mv * (1 - sA));
    }
    // Spieler
    const m = A.boss ? 1e5 : A.r * A.r;
    for (const g of S.body) for (const c of circles(A)) {
      const dx = c.x - g.x, dy = c.y - g.y, d = Math.hypot(dx, dy) || 0.01, o = c.r + gR(g) - d; if (o <= 0) continue;
      const nx = dx / d, ny = dy / d;
      if (m > 2 * pm) { const sh = m / (m + pm); S.x -= nx * o * 0.5 * sh; S.y -= ny * o * 0.5 * sh; shift(A, nx * o * 0.5 * (1 - sh), ny * o * 0.5 * (1 - sh)); }
      else shift(A, nx * o * 0.5, ny * o * 0.5);
    }
  }
}
function fireBolt(x: number, y: number, ang: number, dmg: number, color: number, gift = 0, blut = 0, spd = 420, opts: Partial<Proj> = {}) {
  projs.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, life: 1.2 * (1 + 0.18 * mc('hals')), dmg, mine: true, gift, blut, r: 4, color, ...opts });
}
const EVOS: { key: string; name: string; from: string; need: string; desc: string; ok: (g: Glied) => boolean }[] = [
  { key: 'todes', name: 'Todessichel', from: 'sichel', need: 'Hakenstachel am Körper', desc: 'Riesiger Kreis, eine Zelle mehr, jeder Treffer blutet.', ok: () => S.body.some(b => b.organ === 'haken') },
  { key: 'gewitter', name: 'Gewitterzelle', from: 'elektro', need: 'Schleimhülle am Körper', desc: 'Radius ×1,4, macht erst nass, dann Strom: Kurzschluss garantiert.', ok: () => S.body.some(b => b.organ === 'schleim') },
  { key: 'lanze', name: 'Lanzenkopf', from: 'ramm', need: 'Rückstoßdüse am Körper', desc: 'Im Boost doppelter Schaden, betäubt 0,8 s.', ok: () => S.body.some(b => b.organ === 'jet') },
  { key: 'blutsauger', name: 'Blutsauger', from: 'saug', need: 'Regenerationszelle am Körper', desc: 'Überheilung wird zu Schild (bis 50).', ok: () => S.body.some(b => b.organ === 'regen') },
  { key: 'koenig', name: 'Geißelkönig', from: 'peitsche', need: 'sitzt mind. 4 Glieder vom Kopf', desc: 'Schlag betäubt 0,4 s, mehr Schaden.', ok: g => depthOf(g) >= 4 },
  { key: 'hagel', name: 'Sporenhagel', from: 'spuck', need: 'Mutation Doppelkammer', desc: 'Breiter Fächer durchdringender Geschosse.', ok: () => mc('doppel') > 0 },
  { key: 'giftsee', name: 'Giftsee', from: 'gift', need: 'Mutation Katalysator', desc: 'Treffer hinterlassen Giftpfützen.', ok: () => mc('kata') > 0 },
];
const evoPrice = () => Math.round(60 * (1 + 0.25 * klasse()) * 2.5);
let boostOn = false;
const NEWK = new Set(['nadel', 'ziel', 'thermo', 'nerven', 'saeure', 'blitz', 'strahl', 'spore', 'schleim', 'elektro', 'leucht']);
function shoot(g: Glied, cd: number, range: number, spd: number, dmg: number, color: number, opts: Partial<Proj>, n = 1, gift = 0, blut = 0) {
  if (g.cd > 0) return; let ang: number;
  if (S.tap) { if (!aim.down) return; ang = Math.atan2(aim.y - g.y, aim.x - g.x); }
  else { const t = nearestEnemyCirc(g.x, g.y, range * (1 + 0.18 * mc('hals'))); if (!t) return; ang = L.leadAngle(g.x, g.y, t.c.x, t.c.y, t.e.vx, t.e.vy, spd); }
  for (let i = 0; i < n; i++) fireBolt(g.x, g.y, ang + (n > 1 ? (i - (n - 1) / 2) * 0.25 : 0), dmg, color, gift, blut, spd, opts);
  g.cd = cd;
}
function boomAt(x: number, y: number, r: number, dmg: number, st?: string) { fxAdd(x, y, r, 0xffa050); for (const o of enemies) if (Math.hypot(o.x - x, o.y - y) < r + o.r) { hurtEnemy(o, dmg); if (st) applyStatus(o, st, 3, 6); } }
function runNew(g: Glied, key: string, p: number, dmgm: number, dt: number) {
  const t3 = g.tier >= 3; const col = ORG[key].color;
  const near = (r: number) => enemies.filter(e => circles(e).some(c => Math.hypot(c.x - g.x, c.y - g.y) < c.r + r));
  if (key === 'nadel') shoot(g, 0.35, 420, 620, 9 * p * dmgm, col, { pierce: t3 ? 3 : 1, life: 0.9 }, 1, 0, t3 ? 3 * p : 0);
  else if (key === 'ziel') shoot(g, 1.1, 480, 260, 22 * p * dmgm, col, { home: 4, life: 2.4 }, t3 ? 2 : 1);
  else if (key === 'thermo') shoot(g, 2.0, 380, 300, 12 * p * dmgm, col, { boom: 45 * (t3 ? 1.5 : 1), st: 'brennt' });
  else if (key === 'nerven') shoot(g, 1.0, 380, 420, 8 * p * dmgm, col, { st: 'weak' });
  else if (key === 'saeure') {
    if (g.cd > 0) return; const t = S.tap ? (aim.down ? nearestEnemyCirc(aim.x, aim.y, 120) : null) : nearestEnemyCirc(g.x, g.y, 110); if (!t) return;
    const a = Math.atan2(t.c.y - g.y, t.c.x - g.x); let any = false;
    for (const e of enemies) for (const c of circles(e)) { const dd = Math.hypot(c.x - g.x, c.y - g.y); if (dd < 110 + c.r && L.inCone(a, Math.atan2(c.y - g.y, c.x - g.x), 0.8 + Math.asin(Math.min(1, c.r / Math.max(dd, c.r))))) { hurtEnemy(e, 14 * p * dmgm); applyStatus(e, 'zer', 4); if (t3) for (const o of enemies) if (o !== e && Math.hypot(o.x - e.x, o.y - e.y) < 60) applyStatus(o, 'zer', 3); any = true; break; } }
    if (any) { fxAdd(g.x + Math.cos(a) * 55, g.y + Math.sin(a) * 55, 55, col); g.cd = 1.6; }
  } else if (key === 'blitz') {
    if (g.cd > 0) return; const t = nearestEnemyCirc(g.x, g.y, 260); if (!t) return;
    let cur = { x: g.x, y: g.y }; let e: Enemy | null = t.e; const done: Enemy[] = []; const hops = t3 ? 6 : 4;
    for (let h = 0; h < hops && e; h++) { hurtEnemy(e, 22 * p * dmgm); applyStatus(e, 'strom', 0.35); arcs.push({ x1: cur.x, y1: cur.y, x2: e.x, y2: e.y, t: 0.2 }); done.push(e); cur = { x: e.x, y: e.y }; const from = cur; e = null; let bd = 140; for (const o of enemies) if (!done.includes(o) && o.hp > 0) { const d = Math.hypot(o.x - from.x, o.y - from.y); if (d < bd) { bd = d; e = o; } } }
    g.cd = 2.6;
  } else if (key === 'strahl') {
    const t = nearestEnemyCirc(g.x, g.y, 230); const bm = beams.get(g.id) ?? { tgt: -1, t: 0 };
    if (!t || (S.tap && !aim.down)) { beams.delete(g.id); return; }
    if (bm.tgt === t.e.id) bm.t += dt; else { bm.tgt = t.e.id; bm.t = 0; } beams.set(g.id, bm);
    arcs.push({ x1: g.x, y1: g.y, x2: t.c.x, y2: t.c.y, t: 0.05 });
    if (g.cd <= 0) { hurtEnemy(t.e, 18 * p * dmgm * Math.min(t3 ? 4 : 3, 1 + 0.6 * bm.t) * 0.15); g.cd = 0.15; }
  } else if (key === 'spore') {
    if (g.cd > 0) return; if (mines.filter(m => m.owner === g.id).length >= 5 || !near(520).length) return;
    { const tt = nearestEnemyCirc(g.x, g.y, 520); const aa = tt ? Math.atan2(tt.c.y - g.y, tt.c.x - g.x) : 0; const dd = tt ? Math.min(90, tt.d + 10) : 40; mines.push({ x: g.x + Math.cos(aa) * dd, y: g.y + Math.sin(aa) * dd, t: 12, owner: g.id, p: p * dmgm }); } g.cd = 3.2;
  } else if (key === 'schleim') { if (g.cd > 0) return; for (const e of near(60 + gR(g))) applyStatus(e, 'nass', 5); g.cd = 0.5; }
  else if (key === 'leucht') { if (g.cd > 0) return; for (const e of near(160)) applyStatus(e, 'mark', 1.5); g.cd = 0.5; }
  else if (key === 'elektro') {
    if (g.cd > 0) return; const rr = 85 * (g.evo === 'gewitter' ? 1.4 : 1); const hit = near(rr); if (!hit.length) return;
    for (const e of hit) { if (g.evo === 'gewitter') applyStatus(e, 'nass', 5); hurtEnemy(e, 18 * p * dmgm); applyStatus(e, 'strom', 0.35); } fxAdd(g.x, g.y, rr, 0xffff80); g.cd = 2.8;
  }
}
function sim(dt: number, scene: Phaser.Scene) {
  S.time += dt; S.hitT += dt; S.grace -= dt; for (const rg of rings) rg.t -= dt; rings = rings.filter(rg => rg.t > 0); if (S.inv > 0) S.inv -= dt; if (S.strike > 0) S.strike -= dt; if (msgT > 0) { msgT -= dt; if (msgT <= 0) $('msg').textContent = ''; }
  // Bewegung
  const { dx, dy } = dirInput(); let sp = 170 * speedMul();
  const jets = organs('jet'); const boosting = jets.length > 0 && (boostHeld || keys[' '] || keys['shift']) && S.energy > 1 && (dx || dy);
  boostOn = !!boosting;
  if (boosting) { sp *= 1.5 + 0.15 * TIERMULT[jets[0].tier]; S.energy -= boostCost() * dt; } else S.energy = Math.min(100, S.energy + 15 * (1 + 0.3 * mc('mito')) * dt);
  let tx = dx * sp, ty = dy * sp;
  if (S.tap && S.strike > 0 && aim.down) { const a = Math.atan2(aim.y - S.y, aim.x - S.x); tx = Math.cos(a) * sp * 1.5; ty = Math.sin(a) * sp * 1.5; }
  const acc = 1 + 0.35 * organs('zilien').length; S.vx += (tx - S.vx) * Math.min(1, dt * 6 * acc); S.vy += (ty - S.vy) * Math.min(1, dt * 6 * acc);
  S.x += S.vx * dt; S.y += S.vy * dt;
  const sp2 = Math.hypot(S.vx, S.vy); if (sp2 > 12) S.ang += wrap(Math.atan2(S.vy, S.vx) - S.ang) * Math.min(1, dt * 10 * (1 + 0.1 * S.body.filter(b => b.form === 3).length + 0.35 * organs('zilien').length));
  const dd = Math.hypot(S.x, S.y); if (dd > WORLD_R) { S.x *= WORLD_R / dd; S.y *= WORLD_R / dd; }
  const hr = gR(S.body[0]);
  for (const o of obstacles) { const d = Math.hypot(S.x - o.x, S.y - o.y); if (d < o.r + hr) { S.x = o.x + (S.x - o.x) / d * (o.r + hr); S.y = o.y + (S.y - o.y) / d * (o.r + hr); } }
  layout(dt, false);
  nearSt = null; for (const st of stations) if (Math.hypot(S.x - st.x, S.y - st.y) < USE_R) nearSt = st;
  // Regeneration, Blase
  for (const g of organs('regen')) S.hp = Math.min(maxHp(), S.hp + 1.5 * pw(g) * dt);
  for (const g of organs('regen')) if (mc('blutdurst')) S.hp -= 0.75 * pw(g) * dt;
  if (mc('regen')) S.hp = Math.min(maxHp(), S.hp + 0.6 * mc('regen') * dt);
  S.glykoCd -= dt;
  const bl = organs('blase'); if (bl.length) { const mx = bl.reduce((a, g) => a + 30 * pw(g), 0); if (S.hitT > 2.5) S.shield = Math.min(mx, S.shield + 8 * dt); S.shield = Math.min(S.shield, mx); } else S.shield = 0;
  // Organe
  const tapFire = S.tap && aim.down;
  for (const g of S.body) {
    if (!g.organ) continue; g.cd -= dt * (1 / Math.max(0.4, 1 - 0.08 * mc('cdr'))) * (g.typ === 4 ? 1 / 0.88 : 1); const key = g.organ; const p = pw(g) * 1; const dmgm = dmgMul();
    const formB = g.form === 2 ? 1.25 : 1;
    if (key === 'spuck' || key === 'salve' || key === 'gift' || key === 'strom') {
      if (g.cd > 0) continue;
      const range = (key === 'strom' ? 190 : key === 'salve' ? 320 : 380) * (key === 'strom' ? 1 : 1 + 0.18 * mc('hals'));
      let ang: number | null = null; let tgt: ReturnType<typeof nearestEnemyCirc> = null;
      if (S.tap) { if (!tapFire) continue; ang = Math.atan2(aim.y - g.y, aim.x - g.x); if (key === 'strom') { tgt = nearestEnemyCirc(aim.x, aim.y, 80); if (!tgt) continue; } }
      else { tgt = nearestEnemyCirc(g.x, g.y, range); if (!tgt) continue; ang = key === 'strom' ? Math.atan2(tgt.c.y - g.y, tgt.c.x - g.x) : L.leadAngle(g.x, g.y, tgt.c.x, tgt.c.y, tgt.e.vx, tgt.e.vy, 420); }
      const fire = (x: number, y: number, a: number, k: number) => {
        const ex = mc('doppel'); const offs = [0]; for (let q = 1; q <= ex; q++) offs.push(q * 0.12, -q * 0.12);
        if (key === 'spuck' && g.evo === 'hagel') for (let q = -2; q <= 2; q++) fireBolt(x, y, a + q * 0.16, 11 * p * dmgm * k, 0xb0ff60, 0, 0, 420, { pierce: 1 });
        else if (key === 'spuck') for (const o of offs) fireBolt(x, y, a + o, 18 * p * dmgm * k, 0x80ff90);
        else if (key === 'salve') for (let i = -1; i <= 1; i++) fireBolt(x, y, a + i * 0.22, 11 * p * dmgm * k, 0xa0ffe0);
        else if (key === 'gift') for (const o of offs) fireBolt(x, y, a + o, 6 * p * dmgm * k, 0xc080ff, 6 * p * k, 0, 420, g.evo === 'giftsee' ? { puddle: true } : {});
      };
      if (key === 'strom') { const t = tgt!; if (Math.hypot(t.c.x - g.x, t.c.y - g.y) - t.c.r > 190 && !S.tap) continue; hurtEnemy(t.e, 14 * p * dmgm, 0, 0, 0.35 + 0.15 * mc('leit')); floatText(t.c.x, t.c.y, '⚡', '#8cf'); arcs.push({ x1: g.x, y1: g.y, x2: t.c.x, y2: t.c.y, t: 0.15 }); }
      else { fire(g.x, g.y, ang!, 1); for (let i = 0; i < S.copies; i++) if (copyPos[i]) fire(copyPos[i].x, copyPos[i].y, ang!, 0.5 + 0.2 * mc('kern')); }
      g.cd = ({ spuck: 0.6, salve: 1.4, gift: 0.9, strom: 1.2 } as Record<string, number>)[key];
    } else if (NEWK.has(key)) {
      runNew(g, key, p, dmgm, dt);
    } else if (key === 'dorn') {
      const reach = gR(g) + reachOf(g); const cone = false;
      for (const e of enemies) {
        const cd = e.mcd[g.id] || 0; if (cd > 0) { e.mcd[g.id] = cd - dt; continue; }
        let hit = false;
        for (const c of circles(e)) {
          const dd = Math.hypot(c.x - g.x, c.y - g.y); if (dd >= c.r + reach) continue;
          if (cone && !L.inCone(g.ang, Math.atan2(c.y - g.y, c.x - g.x), 1.22 + Math.asin(Math.min(1, c.r / Math.max(dd, c.r))))) continue;
          hit = true; break;
        }
        if (!hit) continue;
        const kd = Math.atan2(e.y - g.y, e.x - g.x), km = e.boss ? 0.1 : clamp(12 / e.r, 0.2, 1) * 260;
        const kx = Math.cos(kd) * km, ky = Math.sin(kd) * km;
        hurtEnemy(e, 12 * p * dmgm, 0, 0, 0, kx * 0.5, ky * 0.5);
        e.mcd[g.id] = 0.5;
      }
    }
  }
  updateDrones(dt);
  // Kopien in Formation
  const slots = [[-45, -32], [-45, 32], [-80, 0]];
  for (let i = 0; i < S.copies; i++) {
    const c = Math.cos(S.ang), s = Math.sin(S.ang); const tx = S.x + slots[i][0] * c - slots[i][1] * s, ty = S.y + slots[i][0] * s + slots[i][1] * c;
    if (!copyPos[i]) copyPos[i] = { x: tx, y: ty }; copyPos[i].x += (tx - copyPos[i].x) * Math.min(1, dt * 6); copyPos[i].y += (ty - copyPos[i].y) * Math.min(1, dt * 6);
    const melee = S.body.filter(g => g.organ && ['stachel', 'haken', 'sichel'].includes(g.organ)); if (!melee.length) continue;
    const base = 0.5 * 24 * dmgMul() * pw(melee[0]);
    for (const e of enemies) { const cd = e.mcd[-i - 1] || 0; if (cd > 0) { e.mcd[-i - 1] = cd - dt; continue; } for (const c of circles(e)) if (Math.hypot(c.x - copyPos[i].x, c.y - copyPos[i].y) < c.r + 8) { hurtEnemy(e, base); e.mcd[-i - 1] = 0.5; break; } }
  }
  // Minen, Tinte, Effekte
  for (const m of mines) { m.t -= dt; for (const e of enemies) if (Math.hypot(e.x - m.x, e.y - m.y) < 55 + e.r) { e.gift = Math.max(e.gift, 1.2); e.giftDps = Math.max(e.giftDps, 4 * m.p); } }
  mines = mines.filter(m => m.t > 0);
  for (const c of clouds) { c.t -= dt; for (const e of enemies) if (Math.hypot(e.x - c.x, e.y - c.y) < 50 + e.r) e.st.blind = Math.max(e.st.blind, 1.5); }
  clouds = clouds.filter(c => c.t > 0); for (const f of fxs) f.t -= dt; fxs = fxs.filter(f => f.t > 0); S.inkCd -= dt;
  S.adrenal = organs('adrenal').length > 0 && S.hp < 0.4 * maxHp();
  for (const g of organs('chloro')) addDna(0.8 * TIERMULT[g.tier] * (1 + 0.1 * (S.stufe - 1)) * (g.tier >= 3 && zoneAt(S.x, S.y) === ZONES[0] ? 2 : 1) * dt);
  // Geschosse
  for (const q of projs) {
    if (q.home && q.mine) { let be: Enemy | null = null, bd = 420; for (const e of enemies) { const d = Math.hypot(e.x - q.x, e.y - q.y); if (d < bd) { bd = d; be = e; } } if (be) { const sp = Math.hypot(q.vx, q.vy); const cur = Math.atan2(q.vy, q.vx); const want = Math.atan2(be.y - q.y, be.x - q.x); const na = cur + clamp(wrap(want - cur), -q.home * dt, q.home * dt); q.vx = Math.cos(na) * sp; q.vy = Math.sin(na) * sp; } }
    q.x += q.vx * dt; q.y += q.vy * dt; q.life -= dt;
  }
  for (const q of projs) {
    if (q.life <= 0) continue;
    if (q.mine) { for (const e of enemies) { let hit = false; for (const c of circles(e)) if (Math.hypot(c.x - q.x, c.y - q.y) < c.r + q.r) { hit = true; break; } if (hit && !(q.hits && q.hits.includes(e.id))) { hurtEnemy(e, q.dmg, q.gift, q.blut); if (q.st) applyStatus(e, q.st, q.st === 'brennt' ? 3 : 4, 6); if (q.boom) boomAt(q.x, q.y, q.boom, q.dmg * 0.8, q.st); if (q.puddle) mines.push({ x: q.x, y: q.y, t: 6, owner: -1, p: 1 }); if (q.pierce && q.pierce > 0) { q.pierce--; (q.hits ||= []).push(e.id); } else q.life = 0; break; } } }
    else { for (const g of S.body) if (Math.hypot(g.x - q.x, g.y - q.y) < gR(g) + q.r) { hurtPlayer(q.dmg); q.life = 0; break; } }
  }
  projs = projs.filter(q => q.life > 0); for (const a of arcs) a.t -= dt; arcs = arcs.filter(a => a.t > 0);
  // Gegner
  const pBud = L.playerBudget(klasse(), S.stufe);
  for (const e of enemies) {
    e.flash -= dt; e.cdHit -= dt; e.accT -= dt; e.cdLunge -= dt;
    if (e.accT <= 0) { if (e.acc >= 1) floatText(e.x, e.y - e.r - 6, String(Math.round(e.acc)), '#fff'); e.acc = 0; e.accT = 0.3; }
    if (e.gift > 0) { e.gift -= dt; let d = e.giftDps; if (e.blut > 0) { d *= 1.5; if (!e.bv) { e.bv = true; floatText(e.x, e.y - e.r - 10, 'Blutvergiftung!', '#f6f'); } } e.hp -= d * dt; }
    if (e.blut > 0) { e.blut -= dt; let d = e.blutDps; if (e.gift > 0) d *= 1.5; e.hp -= d * dt; }
    if (e.hp <= 0) continue;
    const dxp = S.x - e.x, dyp = S.y - e.y, dp = Math.hypot(dxp, dyp) || 1;
    e.retarget -= dt; if (e.retarget <= 0) { e.retarget = 0.5; chooseTarget(e, dp, pBud); }
    for (const k in e.st) if (k !== 'brennD' && e.st[k] > 0) e.st[k] -= dt;
    if (e.st.brennt > 0) { e.hp -= e.st.brennD * dt; if (e.st.brennt <= 0) e.st.brennD = 0; }
    let tvx = 0, tvy = 0; const slow = e.stun > 0 ? 0 : (e.st.nass > 0 ? 0.6 : 1) * (e.st.weak > 0 ? 0.8 : 1); if (e.stun > 0) e.stun -= dt;
    const tgtE = e.target >= 0 ? enemies.find(o => o.id === e.target && o.hp > 0) : undefined;
    if (e.target >= 0 && !tgtE) { e.mode = 'streifen'; e.target = -2; }
    if (e.mode === 'fliehen') {
      const sx = tgtE ? tgtE.x : S.x, sy = tgtE ? tgtE.y : S.y, d = Math.hypot(e.x - sx, e.y - sy) || 1;
      const fs = e.speed * (tgtE ? 0.85 : 1); tvx = (e.x - sx) / d * fs; tvy = (e.y - sy) / d * fs;
    } else if (e.mode === 'jagen') {
      const tx = tgtE ? tgtE.x : S.x, ty = tgtE ? tgtE.y : S.y, td = Math.hypot(tx - e.x, ty - e.y) || 1;
      let spd = e.speed * (tgtE ? 0.85 : 1) * (e.boss && e.hp < e.maxhp / 2 ? 1.3 : 1);
      if (e.dash > 0) { e.dash -= dt; tvx = Math.cos(e.dashAng) * spd * 3; tvy = Math.sin(e.dashAng) * spd * 3; }
      else if (e.wind > 0) { e.wind -= dt; if (e.wind <= 0) { e.lunge = 0.35; e.lungeAng = Math.atan2(ty - e.y, tx - e.x); e.cdLunge = 3; } }
      else if (e.lunge > 0) { e.lunge -= dt; tvx = Math.cos(e.lungeAng) * e.speed * 2.6; tvy = Math.sin(e.lungeAng) * e.speed * 2.6; }
      else { if (e.role === 2 && !e.boss && e.cdLunge <= 0 && td < 170) e.wind = 0.4; tvx = (tx - e.x) / td * spd; tvy = (ty - e.y) / td * spd; }
    } else {
      e.wander += rnd(-1, 1) * dt * 2;
      if (e.hasF) { const d = Math.hypot(e.fx - e.x, e.fy - e.y) || 1; tvx = (e.fx - e.x) / d * e.speed * 0.5; tvy = (e.fy - e.y) / d * e.speed * 0.5; }
      else if (e.diet === 1 && dp < 1800) { const w = 0.4 + 0.15 * Math.sin(e.wander); tvx = (Math.cos(e.wander) * (1 - w) + dxp / dp * w) * e.speed * 0.55; tvy = (Math.sin(e.wander) * (1 - w) + dyp / dp * w) * e.speed * 0.55; }
      else { tvx = Math.cos(e.wander) * e.speed * 0.4; tvy = Math.sin(e.wander) * e.speed * 0.4; }
      if (e.diet !== 1) for (const f of foods) if (f.v > 0 && f.t < 2 && Math.hypot(f.x - e.x, f.y - e.y) < e.r + 8) { f.v = 0; e.hasF = false; break; }
    }
    e.vx += (tvx * slow - e.vx) * Math.min(1, dt * 3); e.vy += (tvy * slow - e.vy) * Math.min(1, dt * 3);
    e.x += (e.vx + e.kx) * dt; e.y += (e.vy + e.ky) * dt; const kd = Math.max(0, 1 - 6 * dt); e.kx *= kd; e.ky *= kd;
    for (const st of stations) { const sd = Math.hypot(e.x - st.x, e.y - st.y); if (sd < STATION_R && !e.boss) { e.x += (e.x - st.x) / (sd || 1) * 260 * dt; e.y += (e.y - st.y) / (sd || 1) * 260 * dt; } }
    if (Math.hypot(e.vx, e.vy) > 5) e.ang = Math.atan2(e.vy, e.vx);
    let px = e.x, py = e.y; for (const sg of e.segs) { const ddx = px - sg.x, ddy = py - sg.y, d = Math.hypot(ddx, ddy) || 1; const want = (px === e.x ? e.r : sg.r) * 1.1 + sg.r * 0.6; if (d > want) { sg.x = px - ddx / d * want; sg.y = py - ddy / d * want; } px = sg.x; py = sg.y; }
    if (e.kind === 'qualle') {
      e.t2 -= dt;
      if (e.chg > 0) { e.chg -= dt; fxAdd(e.x, e.y, 165 * (1 - e.chg / 0.7), 0x80d0ff, 0.06); if (e.chg <= 0) { if (dp < 165) hurtPlayer(10 * (1 + 0.08 * (S.stufe - 1)) * gefF(), e.x, e.y); fxAdd(e.x, e.y, 165, 0xc0f0ff, 0.3); e.t2 = 5; } }
      else if (e.t2 <= 0 && dp < 170) e.chg = 0.7;
    }
    if (e.kind === 'kolonie') { e.t2 -= dt; if (e.t2 <= 0 && enemies.filter(o => o.owner === e.id && o.hp > 0).length < 4) { const c = mkEnemy(Math.random() < 0.6 ? 0 : 1, e.x + rnd(-60, 60), e.y + rnd(-60, 60)); c.owner = e.id; enemies.push(c); e.t2 = 6; } else if (e.t2 <= 0) e.t2 = 2; }
    // Angriffe
    if (e.stun <= 0) {
      if (e.shoots && dp < 520 && (e.boss || (e.mode === 'jagen' && e.target === -1))) {
        e.cdShot -= dt;
        const fire = () => { const a = Math.atan2(S.y - e.y, S.x - e.x); const dm = e.boss ? 12 * gefF() * (1 + 0.1 * klasse()) : L.enemyShotDmg(klasse(), S.stufe, gefF()); if (e.boss === 2) for (let i = -1; i <= 1; i++) enemyShoot(e, a + i * 0.25, dm); else enemyShoot(e, a, dm); };
        if (e.warn > 0) { e.warn -= dt; if (e.warn <= 0) fire(); }
        else if (e.cdShot <= 0) { e.cdShot = e.boss ? 1.6 : 2.2; if (e.boss) fire(); else e.warn = 0.35; }
      }
      if (e.boss) { e.cdSpecial -= dt; if (e.cdSpecial <= 0) { if (e.boss === 1) { e.cdSpecial = 3.5; for (let i = 0; i < 10; i++) enemyShoot(e, i * 0.628, 10 * gefF(), 0x80d080); if (Math.random() < 0.4) enemies.push(mkEnemy(0, e.x + 80, e.y, false)); } else { e.cdSpecial = 4; e.dash = 0.7; e.dashAng = Math.atan2(dyp, dxp); } } }
      if (e.contact > 0 && e.cdHit <= 0) {
        if (e.mode === 'jagen' && tgtE) {
          let hit = false; for (const c of circles(e)) { for (const c2 of circles(tgtE)) if (Math.hypot(c.x - c2.x, c.y - c2.y) < c.r + c2.r + 4) { hit = true; break; } if (hit) break; }
          if (hit) { const dm = e.contact * 0.5; tgtE.hp -= dm; tgtE.flash = 0.1; tgtE.alert = true; tgtE.acc += dm; if (tgtE.hp <= 0 && !tgtE.killer) tgtE.killer = e; e.cdHit = 0.5; }
        } else if (S.grace <= 0 && (e.diet !== 0 || (e.alert && e.mode === 'jagen'))) {
          for (const g of S.body) { let hit = false; for (const c of circles(e)) if (Math.hypot(c.x - g.x, c.y - g.y) < c.r + gR(g) * 0.9 + 6) { hit = true; break; } if (hit) { hurtPlayer(e.contact * 0.5 * (e.st.nass > 0 ? 0.85 : 1) * (e.st.weak > 0 ? 0.7 : 1), e.x, e.y, e); e.cdHit = 0.5; S.grace = 0.15; break; } }
        }
      }
    }
  }
  collideAll();
  for (const e of enemies) if (e.hp <= 0) killEnemy(e, e.killer);
  enemies = enemies.filter(e => e.hp > 0 && (e.boss || Math.hypot(e.x - S.x, e.y - S.y) < 2000));
  // Nahrung
  const mr = mouthR(); const mg = organs('magnet').reduce((a, g) => a + 70 * pw(g), 0); const head = S.body[0]; const ml = MAULS.find(m => m.key === S.maul)!;
  for (const f of foods) {
    const d = Math.hypot(f.x - head.x, f.y - head.y);
    const isMeat = f.t === 2 || f.t === 4; const edible = f.t === 3 || (isMeat ? ml.meat : ml.plant) > 0; if (!edible) continue;
    if (mg > 0 && d < mg + 40) { f.x += (head.x - f.x) / d * 160 * dt; f.y += (head.y - f.y) / d * 160 * dt; }
    if (d < mr + f.r && f.t === 3) { f.v = 0; S.pendMut++; S.openMut = true; say('Genkapsel!', 2); }
    else if (d < mr + f.r) { const v = f.v * (isMeat ? ml.meat * S.meatMul : ml.plant * S.plantMul) * dnaMul(); addDna(v); f.v = 0; if (v >= 3) floatText(f.x, f.y, '+' + Math.round(v), '#cf8'); }
  }
  let mobs = 0;
  for (const f of foods) if (f.t === 4 && f.v > 0) {
    mobs++; f.a = (f.a ?? rnd(0, 6.28)) + rnd(-1, 1) * dt * 3; 
    let vx = Math.cos(f.a) * 45, vy = Math.sin(f.a) * 45;
    f.x += vx * dt; f.y += vy * dt; const dd = Math.hypot(f.x, f.y); if (dd > WORLD_R - 20) { f.x *= (WORLD_R - 20) / dd; f.y *= (WORLD_R - 20) / dd; f.a += 3; }
  }
  if (ml.meat > 0) for (let k = 0; k < 4 && mobs < 45; k++, mobs++) { const a = rnd(0, 6.28), d = rnd(250, 1400); const mx = S.x + Math.cos(a) * d, my = S.y + Math.sin(a) * d; if (Math.hypot(mx, my) < WORLD_R - 30) foods.push({ x: mx, y: my, t: 4, v: 5, r: 7, a: rnd(0, 6.28) }); }
  foods = foods.filter(f => f.v > 0 && Math.hypot(f.x - S.x, f.y - S.y) < 2100);
  let plank = 0, alg = 0; for (const f of foods) { if (f.t === 0) plank++; else if (f.t === 1) alg++; }
  for (let tries = 0; tries < (plank < 200 ? 60 : 3) && plank < 520; tries++) { const a = rnd(0, 6.28), d = Math.sqrt(rnd(150 * 150, 1500 * 1500)); const cx = S.x + Math.cos(a) * d, cy = S.y + Math.sin(a) * d; if (Math.hypot(cx, cy) > WORLD_R) continue; for (let i = 0; i < 12; i++) foods.push({ x: cx + rnd(-60, 60), y: cy + rnd(-60, 60), t: 0, v: 1, r: 3 }); plank += 12; }
  for (let tries = 0; tries < (alg < 20 * S.algMul ? 30 : 2) && alg < 60 * S.algMul; tries++) { const a = rnd(0, 6.28), d = Math.sqrt(rnd(200 * 200, 1600 * 1600)); const cx = S.x + Math.cos(a) * d, cy = S.y + Math.sin(a) * d; if (Math.hypot(cx, cy) > WORLD_R) continue; foods.push({ x: cx, y: cy, t: 1, v: 4, r: 8 }); alg++; }
  // Gegner nachspawnen
  const want = Math.round(L.enemyWant(S.stufe) * S.enemyMult * (S.bossAlive ? 0.4 : 1)); const near = enemies.filter(e => !e.boss).length;
  if (near < want && Math.random() < dt * 2.5) spawnEnemyNearPlayer();
  // Fortschritt
  if (S.stageDna >= goalDna() && isBossStage() && !S.bossSpawned) spawnBoss();
  if (!isBossStage() && S.stageDna >= goalDna() && !S.stageClear) { S.stageClear = true; stageDone(); return; }
  if (isBossStage() && S.bossSpawned && !S.bossAlive && !S.stageClear) { S.stageClear = true; stageDone(); return; }
  if (S.openMut) { S.openMut = false; mutMenu(); return; }
  // Tod
  if (S.hp <= 0 && organs('notzyste').length && S.zyste < (organs('notzyste')[0].tier >= 3 ? 2 : 1)) { S.zyste++; S.hp = maxHp() * 0.35; S.inv = 2; for (const e of enemies) { const dd = Math.hypot(e.x - S.x, e.y - S.y) || 1; if (dd < 260) { e.kx += (e.x - S.x) / dd * 500; e.ky += (e.y - S.y) / dd * 500; } } fxAdd(S.x, S.y, 260, 0xffffff, 0.5); say('Notzyste!', 2); }
  if (S.hp <= 0) {
    if (S.respawns > 0) { S.respawns--; S.hp = maxHp() * 0.6; S.inv = 2.5; enemies = enemies.filter(e => Math.hypot(e.x - S.x, e.y - S.y) > 500); say('Respawn! Noch ' + S.respawns + ' übrig', 2.5); }
    else endRun(false);
  }
  void scene;
}
let arcs: { x1: number; y1: number; x2: number; y2: number; t: number }[] = [];
function stageDone() {
  if (S.stufe >= 6) { endRun(true); return; }
  if (isBossStage()) { bossCardThen(); } else { say('Stufe geschafft!', 1.5); nextStageFlow(); }
}
function bossCardThen() { bossCard(); }

// ---------- Phaser ----------
class Main extends Phaser.Scene {
  gfx!: Phaser.GameObjects.Graphics; labels: Phaser.GameObjects.Text[] = []; lastHud = '';
  create() {
    this.gfx = this.add.graphics(); this.input.addPointer(2);
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => this.down(p));
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => this.move(p));
    this.input.on('pointerup', (p: Phaser.Input.Pointer) => this.up(p));
    window.addEventListener('keydown', e => { const k = e.key.toLowerCase(); keys[k] = true; if (k === 't') toggleMode(); if (k === 'e') useStation(); if (k === 'p' || k === 'escape') togglePause(); if (k === ' ') e.preventDefault(); });
    window.addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
    window.addEventListener('blur', () => { if (S.state === 'play') togglePause(); });
    this.scale.on('resize', () => this.setZoom()); this.setZoom();
  }
  setZoom() { const w = this.scale.width, h = this.scale.height; this.cameras.main.setZoom(Math.min(w, h) / 560 * (S.state === 'editor' ? 1.7 : 1)); }
  down(p: Phaser.Input.Pointer) {
    if (S.state === 'editor') {
      const w = this.cameras.main.getWorldPoint(p.x, p.y); let best = -1, bd = 1e9; for (const g of S.body) { const d = Math.hypot(g.x - w.x, g.y - w.y) - gR(g); if (d < bd) { bd = d; best = g.id; } }
      if (best >= 0 && bd * this.cameras.main.zoom < 36) { S.sel = best; renderEditor(); } return;
    }
    if (S.state !== 'play') return;
    const w = this.cameras.main.getWorldPoint(p.x, p.y);
    const tiltMode = meta.ctrl === 'tilt' && tilt.got;
    if (S.tap && (tiltMode || p.x > this.scale.width * 0.5) && aim.id < 0) { aim = { id: p.id, x: w.x, y: w.y, down: true }; S.strike = 0.5; return; }
    if (tiltMode) return;
    if (meta.ctrl === 'keys' && stick.id < 0) { stick.id = p.id; stick.mouse = true; stick.ox = this.scale.width / 2; stick.oy = this.scale.height / 2; stick.dx = p.x - stick.ox; stick.dy = p.y - stick.oy; return; }
    if (stick.id < 0) { stick.mouse = false; stick.id = p.id; stick.ox = p.x; stick.oy = p.y; stick.dx = stick.dy = 0; const el = $('stick'); el.style.display = 'block'; el.style.left = p.x + 'px'; el.style.top = p.y + 'px'; }
  }
  move(p: Phaser.Input.Pointer) {
    if (p.id === stick.id && stick.mouse) { stick.dx = p.x - stick.ox; stick.dy = p.y - stick.oy; }
    else if (p.id === stick.id) { stick.dx = p.x - stick.ox; stick.dy = p.y - stick.oy; const l = Math.hypot(stick.dx, stick.dy), m = Math.min(l, 50); const k = l ? m / l : 0; ($('stick').firstElementChild as HTMLElement).style.transform = `translate(${stick.dx * k}px,${stick.dy * k}px)`; }
    if (p.id === aim.id) { const w = this.cameras.main.getWorldPoint(p.x, p.y); aim.x = w.x; aim.y = w.y; S.strike = 0.5; }
  }
  up(p: Phaser.Input.Pointer) {
    if (p.id === stick.id) { stick.id = -1; stick.dx = stick.dy = 0; stick.mouse = false; $('stick').style.display = 'none'; }
    if (p.id === aim.id) { aim.id = -1; aim.down = false; }
  }
  update(_t: number, dtms: number) {
    const dt = Math.min(0.05, dtms / 1000);
    if (S.state === 'play') { const was = S.state; sim(dt, this); void was; }
    else if (S.state === 'editor') { /* eingefroren */ }
    for (const t of texts) t.t -= dt; texts = texts.filter(t => t.t > 0);
    if (S.state !== 'editor') this.cameras.main.setZoom(Math.min(this.scale.width, this.scale.height) / 560);
    if (S.state === 'editor') {
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const g of S.body) { const r = gR(g) + 20; x0 = Math.min(x0, g.x - r); x1 = Math.max(x1, g.x + r); y0 = Math.min(y0, g.y - r); y1 = Math.max(y1, g.y + r); }
      const W = this.scale.width, H = this.scale.height; const z = clamp(Math.min(W * 0.9 / (x1 - x0), H * 0.42 / (y1 - y0)), 0.5, 3.2); this.cameras.main.setZoom(z);
      this.cameras.main.centerOn((x0 + x1) / 2, (y0 + y1) / 2 + H * 0.25 / z);
    }
    else this.cameras.main.centerOn(S.x, S.y);
    if (shakeReq > 0) { this.cameras.main.shake(shakeReq, 0.006); shakeReq = 0; }
    hurtFlash = Math.max(0, hurtFlash - dt); $('hurt').style.opacity = String(Math.min(1, hurtFlash / 0.35));
    this.draw(); this.hud(); this.radar();
  }
  draw() {
    const g = this.gfx; g.clear(); const cam = this.cameras.main; const v = cam.worldView;
    const z = zoneAt(S.x, S.y); cam.setBackgroundColor(z.bg);
    // Dekor-Punkte
    g.fillStyle(0xffffff, 0.07); const cs = 140; for (let gx = Math.floor(v.x / cs); gx <= Math.floor(v.right / cs); gx++) for (let gy = Math.floor(v.y / cs); gy <= Math.floor(v.bottom / cs); gy++) { const h = Math.sin(gx * 12.9898 + gy * 78.233) * 43758.5453; const f = h - Math.floor(h); g.fillCircle(gx * cs + f * cs, gy * cs + ((f * 7) % 1) * cs, 1.5 + f * 2); }
    g.lineStyle(6, 0x66aacc, 0.5); g.strokeCircle(0, 0, WORLD_R); g.lineStyle(2, 0xffffff, 0.06); g.strokeCircle(0, 0, ZONES[0].r); g.strokeCircle(0, 0, ZONES[1].r);
    const ed = S.state === 'editor';
    if (!ed) for (const o of obstacles) { if (o.x + o.r < v.x || o.x - o.r > v.right || o.y + o.r < v.y || o.y - o.r > v.bottom) continue; g.fillStyle(0x1c5a3a, 1); g.fillCircle(o.x, o.y, o.r); g.fillStyle(0x2a8a50, 1); g.fillCircle(o.x - o.r * 0.2, o.y - o.r * 0.2, o.r * 0.6); }
    for (const f of ed ? [] : foods) { if (f.x < v.x || f.x > v.right || f.y < v.y || f.y > v.bottom) continue; g.fillStyle(f.t === 3 ? 0xff60ff : f.t === 4 ? 0xff4a4a : f.t === 2 ? 0xff8a70 : f.t === 1 ? 0x5fe07a : 0xb8f8d0, 1); g.fillCircle(f.x, f.y, f.r); if (f.t === 3) { g.lineStyle(2, 0xffffff, 0.8); g.strokeCircle(f.x, f.y, f.r + 4 + Math.sin(S.time * 6) * 2); } }
    for (const e of ed ? [] : enemies) {
      const cs2 = circles(e); for (let i = cs2.length - 1; i >= 0; i--) { const c = cs2[i]; g.fillStyle(e.flash > 0 ? 0xffffff : ((e.warn > 0 || e.wind > 0) && Math.floor(S.time * 12) % 2 === 0) ? 0xffa030 : e.color, e.stun > 0 ? 0.55 : 1); g.fillCircle(c.x, c.y, c.r); if (i === 0 && e.kind === 'kugel') { g.fillStyle(0xe8e060, 1); for (let k = 0; k < 10; k++) { const a = k * 0.628 + S.time * 0.3; g.fillTriangle(c.x + Math.cos(a - 0.15) * c.r, c.y + Math.sin(a - 0.15) * c.r, c.x + Math.cos(a + 0.15) * c.r, c.y + Math.sin(a + 0.15) * c.r, c.x + Math.cos(a) * (c.r + 9), c.y + Math.sin(a) * (c.r + 9)); } }
          if (i === 0) { g.lineStyle(e.elite || e.boss ? 3 : 2.5, e.elite ? 0xffe040 : DIETCOL[e.diet], 0.9); g.strokeCircle(c.x, c.y, c.r); g.fillStyle(0x000000, 0.8); g.fillCircle(c.x + Math.cos(e.ang + 0.6) * c.r * 0.5, c.y + Math.sin(e.ang + 0.6) * c.r * 0.5, c.r * 0.15); g.fillCircle(c.x + Math.cos(e.ang - 0.6) * c.r * 0.5, c.y + Math.sin(e.ang - 0.6) * c.r * 0.5, c.r * 0.15); } }
      if (e.gift > 0) { g.lineStyle(2, 0xb060ff, 0.8); g.strokeCircle(e.x, e.y, e.r + 4); } if (e.blut > 0) { g.lineStyle(2, 0xff3030, 0.8); g.strokeCircle(e.x, e.y, e.r + 7); }
      if (e.hp < e.maxhp) { g.fillStyle(0x000000, 0.6); g.fillRect(e.x - e.r, e.y - e.r - 10, e.r * 2, 4); g.fillStyle(0xff4040, 1); g.fillRect(e.x - e.r, e.y - e.r - 10, e.r * 2 * Math.max(0, e.hp / e.maxhp), 4); }
    }
    for (const q of projs) { g.fillStyle(q.color, 1); g.fillCircle(q.x, q.y, q.r); }
    for (const a of arcs) { g.lineStyle(2, 0x9cf0ff, 1); g.lineBetween(a.x1, a.y1, a.x2, a.y2); }
    for (const st of ed ? [] : stations) { if (st.x < v.x - 300 || st.x > v.right + 300 || st.y < v.y - 300 || st.y > v.bottom + 300) continue;
      g.lineStyle(2, st.kind === 'werk' ? 0x66ffcc : 0xffd060, 0.25); g.strokeCircle(st.x, st.y, STATION_R);
      if (st.kind === 'werk') { g.fillStyle(0x2a6a5a, 1); g.fillCircle(st.x, st.y, 42); g.lineStyle(4, 0x66ffcc, 1); g.strokeCircle(st.x, st.y, 42); g.lineStyle(3, 0x66ffcc, 1); g.lineBetween(st.x - 20, st.y, st.x + 20, st.y); g.lineBetween(st.x, st.y - 20, st.x, st.y + 20); }
      else { g.fillStyle(0x6a5a20, 1); g.fillRect(st.x - 34, st.y - 34, 68, 68); g.lineStyle(4, 0xffd060, 1); g.strokeRect(st.x - 34, st.y - 34, 68, 68); g.fillStyle(0xffd060, 1); g.fillCircle(st.x, st.y, 14); } }
    // Spieler
    if (S.state !== 'menu' && S.body.length) {
      for (let i = 0; i < S.copies; i++) if (copyPos[i]) { g.fillStyle(0x70e8ff, 0.7); g.fillCircle(copyPos[i].x, copyPos[i].y, 8); }
      const blink = S.state !== 'editor' && S.inv > 0 && Math.floor(S.time * 10) % 2 === 0;
      for (let i = S.body.length - 1; i >= 0; i--) {
        const b = S.body[i]; const r = gR(b); const col = b.typ === 1 ? 0x7f9aa8 : b.typ === 2 ? 0xe07a7a : b.typ === 3 ? 0xb07ae0 : b.typ === 4 ? 0xe0d060 : 0x58d0e0;
        if (b.parent >= 0) { const p = gById(b.parent); g.lineStyle(Math.max(3, r * 0.6), 0x2a8aa0, 1); g.lineBetween(p.x, p.y, b.x, b.y); }
        g.fillStyle(blink ? 0xffffff : i === 0 ? 0x80f0ff : col, 1);
        if (b.form === 3) g.fillEllipse(b.x, b.y, r * 3, r * 1);
        else if (b.form === 1) g.fillEllipse(b.x, b.y, r * 2.5, r * 1.6); else if (b.form === 2) { const a = b.ang + (b.parent < 0 ? Math.PI : 0); g.fillTriangle(b.x + Math.cos(a) * r * 1.5, b.y + Math.sin(a) * r * 1.5, b.x + Math.cos(a + 2.4) * r, b.y + Math.sin(a + 2.4) * r, b.x + Math.cos(a - 2.4) * r, b.y + Math.sin(a - 2.4) * r); } else g.fillCircle(b.x, b.y, r);
        if (b.organ) { const d = ORG[b.organ]; const fa = b.ang; const t = S.time;
          if (b.organ === 'dorn') { g.fillStyle(d.color, 1); for (let k = -1; k <= 1; k++) { const a = fa + k * 0.7; g.fillTriangle(b.x + Math.cos(a - 0.2) * r, b.y + Math.sin(a - 0.2) * r, b.x + Math.cos(a + 0.2) * r, b.y + Math.sin(a + 0.2) * r, b.x + Math.cos(a) * (r + reachOf(b)), b.y + Math.sin(a) * (r + reachOf(b))); } }
          else if (DRONE_KEYS.includes(b.organ)) { g.lineStyle(1, d.color, 0.35); { const ds0 = drones.get(b.id); if (ds0 && ds0[0]) g.strokeCircle(b.x, b.y, Math.hypot(ds0[0].x - b.x, ds0[0].y - b.y)); } const ds = drones.get(b.id); if (ds) ds.forEach((dr, di) => { if (S.state === 'editor') { const o = droneOrbit(b, dr, di, ds.length, t); dr.x = o.x; dr.y = o.y; } g.lineStyle(1, d.color, 0.3); g.lineBetween(b.x, b.y, dr.x, dr.y); g.fillStyle(d.color, 1); g.fillCircle(dr.x, dr.y, 6); g.lineStyle(1.5, 0xffffff, 0.95); g.strokeCircle(dr.x, dr.y, 6); if (!SPIN.has(b.organ!)) { const aa = Math.atan2(dr.y - b.y, dr.x - b.x); g.fillStyle(0xffffff, 1); g.fillTriangle(dr.x + Math.cos(aa) * 10, dr.y + Math.sin(aa) * 10, dr.x + Math.cos(aa + 2.2) * 5, dr.y + Math.sin(aa + 2.2) * 5, dr.x + Math.cos(aa - 2.2) * 5, dr.y + Math.sin(aa - 2.2) * 5); } }); }
          g.fillStyle(d.color, 1); g.fillCircle(b.x, b.y, r * 0.5); g.lineStyle(1.5, 0xffffff, 0.9); g.strokeCircle(b.x, b.y, r * 0.5); if (b.evo) { g.lineStyle(2, 0xffdd44, 1); g.strokeCircle(b.x, b.y, r * 0.8); } for (let k = 0; k < b.tier; k++) { g.fillStyle(0xffffff, 1); g.fillCircle(b.x - 4 + k * 4, b.y + r * 0.9 + 3, 1.5); } }
        if (S.state === 'editor' && !b.organ) { g.lineStyle(1.5, 0xffffff, 0.55); g.strokeCircle(b.x, b.y, Math.max(3, r * 0.4)); g.lineBetween(b.x - r * 0.25, b.y, b.x + r * 0.25, b.y); g.lineBetween(b.x, b.y - r * 0.25, b.x, b.y + r * 0.25); }
        if (b.bud) { g.lineStyle(1.5, 0xffe080, 0.9); g.strokeCircle(b.x, b.y, r + 1); }
        if (S.state === 'editor' && b.id === S.sel) { g.lineStyle(2, 0xffee55, 1); g.strokeCircle(b.x, b.y, r + 5); }
      }
      if (S.shield > 0) { g.lineStyle(2, 0x70e0ff, 0.6); g.strokeCircle(S.x, S.y, gR(S.body[0]) + 14); }
      if (S.tap && aim.down) { g.lineStyle(2, 0xffee55, 0.9); g.strokeCircle(aim.x, aim.y, 12); }
    }
    for (let i = 0; i < 40; i++) { const t = this.labels[i]; if (t) t.setVisible(false); }
    for (const f of fxs) { g.lineStyle(3, f.col, Math.max(0, f.t / f.t0)); g.strokeCircle(f.x, f.y, f.r * (1 - 0.3 * f.t / f.t0)); }
    for (const m of mines) { g.fillStyle(0xa0c060, 0.25); g.fillCircle(m.x, m.y, 55); g.fillStyle(0xc0e070, 1); g.fillCircle(m.x, m.y, 5); }
    for (const c of clouds) { g.fillStyle(0x202040, 0.45); g.fillCircle(c.x, c.y, 50); }
    for (const rg of rings) { const k = 1 - rg.t / 0.35; g.lineStyle(3, 0xffffff, rg.t / 0.35); g.strokeCircle(rg.x, rg.y, rg.r + k * 40); }
    texts.forEach((t, i) => { let l = this.labels[i]; if (!l) { l = this.add.text(0, 0, '', { fontSize: '14px', color: '#fff', stroke: '#000', strokeThickness: 3 }); this.labels[i] = l; } if (i >= 40 || !t.s) return; l.setVisible(true).setText(t.s).setColor(t.color).setPosition(t.x - 20, t.y - 20 - (1 - t.t) * 30); });
  }
  radar() {
    const c = $('radar') as HTMLCanvasElement; const w = window.innerWidth, h = window.innerHeight; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    const x = c.getContext('2d')!; x.clearRect(0, 0, w, h); if (S.state !== 'play') return;
    const R = Math.min(w, h) * 0.44, cx = w / 2, cy = h / 2;
    x.strokeStyle = 'rgba(255,255,255,0.05)'; x.lineWidth = 2; x.beginPath(); x.arc(cx, cy, R, 0, 6.2832); x.stroke();
    const mark = (tx: number, ty: number, kind: number) => {
      const dx = tx - S.x, dy = ty - S.y, d = Math.hypot(dx, dy); if (d < 160) return; const a = Math.atan2(dy, dx);
      const near = d < 700 ? 0 : d < 1500 ? 1 : 2; const size = [5.5, 4, 3][near], alpha = [0.5, 0.35, 0.2][near];
      x.save(); x.translate(cx + Math.cos(a) * R, cy + Math.sin(a) * R); x.rotate(a); x.globalAlpha = alpha;
      if (kind === 0) { x.fillStyle = '#66ffcc'; x.beginPath(); x.arc(0, 0, size, 0, 6.2832); x.fill(); }
      else if (kind === 1) { x.fillStyle = '#ffd060'; x.fillRect(-size, -size, size * 2, size * 2); }
      else { x.fillStyle = '#ff4060'; x.beginPath(); x.moveTo(size * 1.4, 0); x.lineTo(-size, -size); x.lineTo(-size, size); x.closePath(); x.fill(); }
      x.restore();
    };
    for (const st of stations) mark(st.x, st.y, st.kind === 'werk' ? 0 : 1);
    for (const e of enemies) if ((e.role === 3 || e.boss) && Math.hypot(e.x - S.x, e.y - S.y) < 2200) mark(e.x, e.y, 2);
  }
  hud() {
    if (S.state === 'menu') { $('hud').style.display = 'none'; $('btns').style.display = 'none'; return; }
    $('hud').style.display = S.state === 'editor' ? 'none' : 'block'; $('btns').style.display = S.state === 'play' || S.state === 'pause' ? 'flex' : 'none';
    ($('lp').style as CSSStyleDeclaration).width = clamp(S.hp / maxHp(), 0, 1) * 100 + '%';
    const hasJet = organs('jet').length > 0; ($('en').style as CSSStyleDeclaration).width = S.energy + '%'; $('en').parentElement!.style.display = hasJet ? 'block' : 'none';
    $('boost').style.display = hasJet ? 'block' : 'none'; $('bcal').style.display = meta.ctrl === 'tilt' ? 'block' : 'none';
    const ba = $('bact'); ba.style.display = nearSt && S.state === 'play' ? 'block' : 'none'; if (nearSt) ba.textContent = (nearSt.kind === 'werk' ? 'Werkstatt öffnen (E)' : 'Händler (E)');
    ($('mu').style as CSSStyleDeclaration).width = clamp(S.mutBar / L.mutThreshold(S.mutN), 0, 1) * 100 + '%';
    const z = zoneAt(S.x, S.y);
    const s1 = `LP ${Math.round(S.hp)}${S.shield > 0 ? ' +' + Math.round(S.shield) : ''} · KP ${kpNow()}/${kpMax()}`;
    const s2 = `DNA ${Math.round(S.dna)}<br>Größe ${totalGP()} · Klasse ${klasse()}${S.pendMut > 0 ? '<br><span style="color:#8f8">Mutation bereit: ' + S.pendMut + '</span>' : ''}`;
    const s3 = `Stufe ${S.stufe}/6 · ${z.name} · ${isBossStage() ? (S.bossSpawned ? 'BOSS!' : Math.floor(S.stageDna) + '/' + goalDna() + ' DNA bis Boss') : Math.floor(S.stageDna) + '/' + goalDna() + ' DNA'}`;
    const k = s1 + s2 + s3; if (k !== this.lastHud) { this.lastHud = k; $('i1').textContent = s1; $('i2').innerHTML = s2; $('i3').textContent = s3; }
  }
}
function useStation() { if (S.state !== 'play' || !nearSt) return; if (nearSt.kind === 'werk') openEditor(nearSt); else shopMenu(nearSt); }
function toggleMode() { S.tap = !S.tap; $('bmode').textContent = S.tap ? 'Tippen' : 'Auto'; $('bmode').classList.toggle('on', S.tap); }
function saveOffline() {
  try {
    const blob = new Blob([PAGE_SRC], { type: 'text/html' }); const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'Ursuppe.html'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000); document.querySelectorAll('[data-act=saveoff]').forEach(b => { b.textContent = 'Heruntergeladen: Ursuppe.html ✓'; });
  } catch { document.querySelectorAll('[data-act=saveoff]').forEach(b => { b.textContent = 'Speichern geht hier nicht'; }); }
}
function togglePause() {
  if (S.state === 'play') { S.state = 'pause'; card(`<h2>Pause</h2><div class="row"><button data-act="resume">Weiter</button>${meta.ctrl === 'tilt' ? '<button data-act="kalib">Neigung neu nullen</button>' : ''}<button data-act="saveoff">Spiel herunterladen (.html)</button><button data-act="menu">Run abbrechen</button></div>${meta.ctrl === 'tilt' ? `<div class="row"><label style="flex:1 1 100%">Neigungs-Empfindlichkeit: <b id="sensv">${meta.sens.toFixed(1)}</b>×<br><input type="range" id="sens" min="0.4" max="2.5" step="0.1" value="${meta.sens}" style="width:100%"></label></div>` : ''}`); }
  else if (S.state === 'pause') { hideCard(); S.state = 'play'; }
}

// ---------- Start ----------
$('card').addEventListener('click', ev => {
  const b = (ev.target as HTMLElement).closest('[data-act]') as HTMLElement | null; if (!b || (b as HTMLButtonElement).disabled) return;
  const act = b.dataset.act!, v = b.dataset.v || '';
  if (act === 'saveoff') saveOffline();
  else if (act === 'start') { initTilt(); hideCard(); newRun(); calibrate(); }
  else if (act === 'menu') { if (S.state === 'pause') { S.state = 'end'; } startMenu(); }
  else if (act === 'align') { meta.align = v as Align; saveMeta(); startMenu(); }
  else if (act === 'maul') { meta.maul = v; saveMeta(); startMenu(); }
  else if (act === 'g_alles') { if (meta.erbgut >= 80) { meta.erbgut -= 80; meta.allesOk = true; meta.maul = 'alles'; saveMeta(); startMenu(); } }
  else if (act === 'gef') { meta.gefahr = +v; saveMeta(); startMenu(); }
  else if (act === 'g_resp') { const c = 40 * Math.pow(3, meta.respawn); if (meta.erbgut >= c) { meta.erbgut -= c; meta.respawn++; saveMeta(); startMenu(); } }
  else if (act === 'g_dna') { const c = Math.round(20 * (1 + meta.startDna / 20)); if (meta.erbgut >= c) { meta.erbgut -= c; meta.startDna += 20; saveMeta(); startMenu(); } }
  else if (act === 'g_hp') { const c = 15 * (meta.hpLvl + 1); if (meta.erbgut >= c) { meta.erbgut -= c; meta.hpLvl++; saveMeta(); startMenu(); } }
  else if (act === 'g_plan') { const c = 30 * (meta.bodyPlan + 1); if (meta.erbgut >= c && meta.bodyPlan < 3) { meta.erbgut -= c; meta.bodyPlan++; saveMeta(); startMenu(); } }
  else if (act === 'g_mut') { const c = 35 * (meta.mutagen + 1); if (meta.erbgut >= c && meta.mutagen < 3) { meta.erbgut -= c; meta.mutagen++; saveMeta(); startMenu(); } }
  else if (act === 'g_food') { const c = 25 * (meta.dnaLvl + 1); if (meta.erbgut >= c) { meta.erbgut -= c; meta.dnaLvl++; saveMeta(); startMenu(); } }
  else if (act === 'mut') applyMut(b.dataset.k!, v);
  else if (act === 'resume') togglePause();
  else if (act === 'evo' && nearSt) { const g = S.body.find(x => x.id === Number(v)); const e = g && EVOS.find(x => x.from === g.organ); if (g && e && S.dna >= evoPrice()) { S.dna -= evoPrice(); g.evo = e.key; shopMenu(nearSt); } }
  else if (act === 'buy' && nearSt) { const have = S.body.find(g => g.organ === v); const cost = have ? L.upgradePrice(shopPrice(v), (have.tier + 1) as 2 | 3) : shopPrice(v); if (S.dna >= cost) { S.dna -= cost; S.dnaOther += cost; placeOrgan(v); shopMenu(nearSt); } }
  else if (act === 'redeem') { hideCard(); mutMenu(); }
  else if (act === 'shopclose') { hideCard(); S.state = 'play'; S.inv = 0.5; }
  else if (act === 'ctrl') { meta.ctrl = v; saveMeta(); startMenu(); }
  else if (act === 'kalib') { calibrate(); togglePause(); }
  else if (act === 'boss') { placeOrgan(v, 2); S.dna += 150; hideCard(); nextStageFlow(); }
  else if (act === 'gab') { if (v === 'calm') { S.enemyMult = 0.75; S.stageMult = 0.9; } else if (v === 'risk') { S.enemyMult = 1.4; S.stageMult = 1.3; S.elitePlus = 2; } else if (v === 'bloom') { S.plantMul = 1.4; S.algMul = 2; } else { S.jagdPlus = 15; S.meatMul = 1.5; S.elitePlus = 1; } hideCard(); startStage(); }
});
$('card').addEventListener('input', ev => { const t = ev.target as HTMLInputElement; if (t.id === 'sens') { meta.sens = +t.value; $('sensv').textContent = meta.sens.toFixed(1); saveMeta(); } });
$('panel').addEventListener('click', ev => { const b = (ev.target as HTMLElement).closest('[data-act]') as HTMLButtonElement | null; if (b && !b.disabled) editorAct(b.dataset.act!, b.dataset.v); });
const boostEl = $('boost'); boostEl.addEventListener('pointerdown', e => { boostHeld = true; e.preventDefault(); }); window.addEventListener('pointerup', () => { boostHeld = false; });
$('bact').addEventListener('click', useStation); $('bcal').addEventListener('click', calibrate); $('bmode').addEventListener('click', toggleMode); $('bpause').addEventListener('click', togglePause);

new Phaser.Game({ type: Phaser.AUTO, parent: 'g', backgroundColor: '#0b3a52', scale: { mode: Phaser.Scale.RESIZE, width: window.innerWidth, height: window.innerHeight }, scene: Main, input: { activePointers: 3 }, render: { antialias: true } });
startMenu();
(window as unknown as { __ur: unknown }).__ur = { applyMut, offerCards, EVOS, mkSpecial, shopMenu: (i: number) => shopMenu(stations[i]), gabelMenu, mc, stations, tilt, useStation, S, enemies: () => enemies, addDna, mkEnemy, editorAct, startStage, newRun, foods: () => foods, giveDna: (n: number) => { S.dna += n; }, kill: () => { enemies.forEach(e => e.hp = 0); }, setStage: (n: number) => { S.stufe = n; startStage(); } };
