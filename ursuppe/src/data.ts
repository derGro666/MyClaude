export type Cat = 'nah' | 'fern' | 'zust' | 'def' | 'move' | 'spez';
export interface OrganDef { key: string; name: string; cat: Cat; tags: Cat[]; color: number; price: number; desc: string; epic?: boolean }
export const ORGANS: OrganDef[] = [
  { key: 'stachel', name: 'Stachel', cat: 'nah', tags: ['nah'], color: 0xffa040, price: 40, desc: 'Schickt Stachelzellen los (1 pro Stufe), die Gegner in etwa einem Drittel der Fernreichweite rammen. Stufe III: Blutung.' },
  { key: 'sichel', name: 'Sichel', cat: 'nah', tags: ['nah'], color: 0xffd060, price: 55, desc: 'Wirbelzellen (1 pro Stufe) kreisen weit um dich und treffen alles, was sie berühren.' },
  { key: 'haken', name: 'Hakenstachel', cat: 'nah', tags: ['nah', 'zust'], color: 0xff6060, price: 60, desc: 'Hakenzellen (1 pro Stufe) heften sich an Gegner und lassen sie bluten.' },
  { key: 'dorn', name: 'Dornenhaut', cat: 'def', tags: ['def', 'nah'], color: 0xc08040, price: 45, desc: 'Rüstung und Dornen: Berührende Gegner nehmen Schaden.' },
  { key: 'spuck', name: 'Spuckdrüse', cat: 'fern', tags: ['fern'], color: 0x60ff90, price: 40, desc: 'Schießt Geschosse (18 Schaden).' },
  { key: 'salve', name: 'Streudrüse', cat: 'fern', tags: ['fern'], color: 0x90ffd0, price: 60, desc: 'Fächer aus 3 Geschossen.' },
  { key: 'strom', name: 'Zitterorgan', cat: 'fern', tags: ['fern', 'zust'], color: 0x80c0ff, price: 70, desc: 'Blitz auf nahen Gegner, betäubt kurz.' },
  { key: 'gift', name: 'Giftdrüse', cat: 'zust', tags: ['zust', 'fern'], color: 0xb060ff, price: 50, desc: 'Giftgeschosse, Schaden über Zeit.' },
  { key: 'panzer', name: 'Panzerplatte', cat: 'def', tags: ['def'], color: 0x9aa4b0, price: 40, desc: 'Verringert jeden Treffer.' },
  { key: 'regen', name: 'Regenerationszelle', cat: 'def', tags: ['def'], color: 0xff90b0, price: 50, desc: 'Heilt dich laufend.' },
  { key: 'blase', name: 'Schutzblase', cat: 'def', tags: ['def'], color: 0x70e0ff, price: 60, desc: 'Fängt Schaden ab, lädt wieder auf.' },
  { key: 'geissel', name: 'Geißel', cat: 'move', tags: ['move'], color: 0xe0e060, price: 40, desc: 'Mehr Tempo.' },
  { key: 'jet', name: 'Rückstoßdüse', cat: 'move', tags: ['move'], color: 0xffffff, price: 55, desc: 'Ermöglicht den Boost (Leertaste oder Knopf), mit mehr Stufen stärker und billiger.' },
  { key: 'magnet', name: 'Magnetorgan', cat: 'spez', tags: ['spez'], color: 0xff60ff, price: 45, desc: 'Zieht Nahrung heran.' },
  { key: 'lippe', name: 'Fresslippe', cat: 'spez', tags: ['spez'], color: 0xffc0a0, price: 50, desc: 'Größeres Maul und +10 % DNA.' },
];
export type Rar = 'c' | 's' | 'e';
const RAR_MAP: Record<string, Rar> = { strom: 's', jet: 's' };
export const rarOf = (key: string): Rar => RAR_MAP[key] ?? 'c';
export const RAR_NAME: Record<Rar, string> = { c: 'gewöhnlich', s: 'selten', e: 'episch' };
export const RAR_COL: Record<Rar, string> = { c: '#aab', s: '#6af', e: '#c8f' };
export const ORG = Object.fromEntries(ORGANS.map(o => [o.key, o])) as Record<string, OrganDef>;
export const TIERMULT = [0, 1, 1.6, 2.4];
export type Align = 'nah' | 'fern' | 'zust' | 'def';
export const ALIGNS: { key: Align; name: string; start: string; desc: string }[] = [
  { key: 'nah', name: 'Nahkampf', start: 'stachel', desc: 'Start: Stachel. Mehr Nahkampforgane im Angebot.' },
  { key: 'fern', name: 'Fernkampf', start: 'spuck', desc: 'Start: Spuckdrüse. Mehr Fernkampforgane.' },
  { key: 'zust', name: 'Zustände', start: 'gift', desc: 'Start: Giftdrüse. Gift, Blutung und Strom.' },
  { key: 'def', name: 'Verteidigung', start: 'dorn', desc: 'Start: Dornenhaut. Mehr Schutzorgane.' },
];
export const MAULS = [
  { key: 'pflanze', name: 'Pflanzenfresser', plant: 1, meat: 0, desc: 'Nur Plankton und Algen (100 %). Fleisch liefert nichts.' },
  { key: 'fleisch', name: 'Fleischfresser', plant: 0, meat: 2.5, desc: 'Nur Fleisch (250 %) und kleine Futter-Tierchen. Pflanzen liefern nichts.' },
  { key: 'alles', name: 'Allesfresser', plant: 0.85, meat: 0.85, desc: 'Alles zu 85 %. Muss im Genom freigeschaltet werden.', locked: true },
];
export interface StatMut { key: string; name: string; desc: string; risk?: boolean; w: number; once?: boolean; max?: number; needs?: 'melee' | 'bolt' | 'copy' }
export const STATMUTS: StatMut[] = [
  { key: 'hp', name: 'Zähe Haut', desc: '+20 % LP, heilt 30.', w: 0.6 },
  { key: 'speed', name: 'Flinke Zellen', desc: '+8 % Tempo.', w: 0.6 },
  { key: 'dna', name: 'Gieriges Maul', desc: '+15 % DNA aus Nahrung.', w: 0.6 },
  { key: 'dmg', name: 'Kräftige Enzyme', desc: '+12 % Schaden.', w: 0.6 },
  { key: 'cdr', name: 'Signalproteine', desc: 'Organe laden 8 % schneller.', w: 0.5 },
  { key: 'regen', name: 'Ribosomen', desc: '+0,6 LP pro Sekunde.', w: 0.5 },
  { key: 'mito', name: 'Mitochondrien', desc: '+30 % Energieladung, Boost kostet 10 % weniger.', w: 0.4 },
  { key: 'zyto', name: 'Zytoskelett', desc: '+2 Rüstung, 30 % weniger Rückstoß.', w: 0.5 },
  { key: 'reiz', name: 'Reizverstärker', desc: '+18 % Schaden der Begleit-Zellen.', w: 0.5, needs: 'melee' },
  { key: 'hals', name: 'Langer Hals', desc: '+18 % Reichweite und Flugdauer der Geschosse.', w: 0.5, needs: 'bolt' },
  { key: 'doppel', name: 'Doppelkammer', desc: '+1 Geschoss je Schussorgan (höchstens 2).', w: 0.2, max: 2, needs: 'bolt' },
  { key: 'kata', name: 'Katalysator', desc: 'Gift und Blutung halten 25 % länger.', w: 0.4 },
  { key: 'wund', name: 'Wundbrand', desc: 'Blutung +40 % Schaden.', w: 0.4 },
  { key: 'leit', name: 'Leitfähigkeit', desc: 'Zitterorgan betäubt 0,15 s länger.', w: 0.3 },
  { key: 'reso', name: 'Resonator', desc: 'Resonanz +10 % je Nachbarglied.', w: 0.4 },
  { key: 'narbe', name: 'Narbengewebe', desc: 'Nach einem Treffer 1 s lang 30 % weniger Schaden.', w: 0.4 },
  { key: 'jaeger', name: 'Jägerinstinkt', desc: 'Jeder Kill gibt +3 DNA.', w: 0.5 },
  { key: 'speicher', name: 'Speicherzellen', desc: 'Stufenende: +10 % DNA (höchstens 40).', w: 0.4 },
  { key: 'kern', name: 'Kernteilung', desc: 'Kopien richten 20 Prozentpunkte mehr Schaden an.', w: 0.3, needs: 'copy' },
  { key: 'crit', name: 'Volltreffer', desc: '+10 % Chance auf doppelten Schaden.', w: 0.3 },
  { key: 'glyko', name: 'Glykokalyx', desc: 'Einmalig: blockt alle 10 s einen Treffer.', w: 0.3, once: true },
  { key: 'chemo', name: 'Chemotaxis', desc: 'Einmalig: Ansaug- und Magnetradius +40 %.', w: 0.4, once: true },
  { key: 'risk', name: 'Wilde Mutation', desc: 'Risiko: +50 % Schaden, aber −25 % maximale LP.', risk: true, w: 0.25 },
];
export const ZONES = [
  { name: 'Flachwasser', r: 1100, bg: 0x0b3a52, f: 1 },
  { name: 'Algenwald', r: 2000, bg: 0x0a3a2c, f: 1.25 },
  { name: 'Tiefsee', r: 99999, bg: 0x070b24, f: 1.55 },
];
export const WORLD_R = 2900;
