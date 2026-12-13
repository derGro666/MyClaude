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
export interface StatMut { key: string; name: string; desc: string; risk?: boolean }
export const STATMUTS: StatMut[] = [
  { key: 'hp', name: 'Zähe Haut', desc: '+25 % maximale LP, heilt 30.' },
  { key: 'speed', name: 'Flinke Zellen', desc: '+10 % Tempo.' },
  { key: 'dna', name: 'Gieriges Maul', desc: '+20 % DNA aus Nahrung.' },
  { key: 'dmg', name: 'Kräftige Enzyme', desc: '+15 % Schaden.' },
  { key: 'risk', name: 'Wilde Mutation', desc: 'Risiko: +50 % Schaden, aber −25 % maximale LP.', risk: true },
];
export const ZONES = [
  { name: 'Flachwasser', r: 1100, bg: 0x0b3a52, f: 1 },
  { name: 'Algenwald', r: 2000, bg: 0x0a3a2c, f: 1.25 },
  { name: 'Tiefsee', r: 99999, bg: 0x070b24, f: 1.55 },
];
export const WORLD_R = 2900;
