export type Cat = 'nah' | 'fern' | 'zust' | 'def' | 'move' | 'spez';
export interface OrganDef { key: string; name: string; cat: Cat; tags: Cat[]; color: number; price: number; desc: string; epic?: boolean; rar?: 'c' | 's' | 'e' }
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
  { key: 'kiefer', name: 'Beißkiefer', cat: 'nah', tags: ['nah'], color: 0xff9060, price: 45, desc: 'Kieferzellen beißen kräftig, langsam, und heilen dich zu 30 % des Schadens. Stufe III: Blutung.' },
  { key: 'peitsche', name: 'Peitschenfaden', cat: 'nah', tags: ['nah'], color: 0xd0a0ff, price: 50, desc: 'Fadenzellen schwingen weit um dich, stärker je weiter das Glied vom Kopf sitzt.', rar: 'c' },
  { key: 'ramm', name: 'Rammsporn', cat: 'nah', tags: ['nah', 'move'], color: 0xffc080, price: 70, desc: 'Sporenzellen rammen, Schaden wächst mit deinem Tempo, starker Rückstoß.', rar: 's' },
  { key: 'saug', name: 'Saugnapf', cat: 'nah', tags: ['nah', 'zust'], color: 0xff80a0, price: 70, desc: 'Saugzellen heften sich an, machen nass und heilen dich zu 50 % des Schadens.', rar: 's' },
  { key: 'zange', name: 'Zangenarm', cat: 'nah', tags: ['nah', 'zust'], color: 0xe0e090, price: 75, desc: 'Zangenzellen packen: Gegner ist 1 s betäubt, dann kräftiger Treffer.', rar: 's' },
  { key: 'stoss', name: 'Stoßzahn', cat: 'nah', tags: ['nah'], color: 0xf0f0e0, price: 75, desc: 'Selten, sehr harter Stoß mit riesigem Rückstoß. Stufe III: betäubt.', rar: 's' },
  { key: 'nadel', name: 'Nadelschuss', cat: 'fern', tags: ['fern'], color: 0xc0ffff, price: 50, desc: 'Schnelle, durchdringende Nadeln. Stufe III: durchdringt 3 und blutet.', rar: 'c' },
  { key: 'saeure', name: 'Säurespritzer', cat: 'fern', tags: ['fern', 'zust'], color: 0xc0ff40, price: 65, desc: 'Kurzer Kegel, der Gegner zerfrisst: sie erleiden 25 % mehr Schaden.', rar: 's' },
  { key: 'thermo', name: 'Thermodrüse', cat: 'fern', tags: ['fern', 'zust'], color: 0xff7030, price: 70, desc: 'Explodierendes Geschoss, setzt Gegner in Brand. Auf Nassen: Dampfexplosion.', rar: 's' },
  { key: 'ziel', name: 'Zielknospe', cat: 'fern', tags: ['fern'], color: 0x90ffa0, price: 70, desc: 'Langsame, lenkende Knospe, die Gegner verfolgt. Stufe III: zwei.', rar: 's' },
  { key: 'blitz', name: 'Blitzkette', cat: 'fern', tags: ['fern', 'zust'], color: 0x60d0ff, price: 120, desc: 'Blitz springt von Gegner zu Gegner. Episch.', rar: 'e' },
  { key: 'strahl', name: 'Lichtstrahl', cat: 'fern', tags: ['fern'], color: 0xfff080, price: 130, desc: 'Dauerstrahl, Schaden steigt, solange er auf dem Ziel bleibt. Episch.', rar: 'e' },
  { key: 'spore', name: 'Sporenwerfer', cat: 'zust', tags: ['zust', 'fern'], color: 0xa0c060, price: 70, desc: 'Legt Giftminen (höchstens 5), die 12 s halten.', rar: 's' },
  { key: 'phagen', name: 'Phagenschwarm', cat: 'zust', tags: ['zust', 'nah'], color: 0x80ff80, price: 120, desc: 'Drei kleine Viren kreisen eng um dich (Stufe III: fünf, Gift). Episch.', rar: 'e' },
  { key: 'schleim', name: 'Schleimhülle', cat: 'zust', tags: ['zust', 'def'], color: 0x80b0ff, price: 50, desc: 'Macht Gegner in der Nähe nass: langsamer und schwächer. Mit Strom: Kurzschluss.', rar: 'c' },
  { key: 'elektro', name: 'Elektroorgan', cat: 'zust', tags: ['zust'], color: 0xffff60, price: 75, desc: 'Entlädt alle 2,8 s einen Impuls im Umkreis. Auf Nassen: Kurzschluss.', rar: 's' },
  { key: 'nerven', name: 'Nervengift', cat: 'zust', tags: ['zust', 'fern'], color: 0xd090ff, price: 65, desc: 'Geschosse schwächen: Ziel macht 30 % weniger Schaden und ist langsamer.', rar: 's' },
  { key: 'leucht', name: 'Leuchtköder', cat: 'zust', tags: ['zust'], color: 0xffe0a0, price: 65, desc: 'Markiert Gegner im Umkreis: sie erleiden 15 % mehr Schaden.', rar: 's' },
  { key: 'zellw', name: 'Zellwasser', cat: 'def', tags: ['def'], color: 0x70c0ff, price: 45, desc: '+35 maximale LP, minimal langsamer.', rar: 'c' },
  { key: 'flimmer', name: 'Flimmerhaut', cat: 'def', tags: ['def', 'move'], color: 0xb0ffd0, price: 70, desc: '12 % Chance, einem Treffer auszuweichen (höchstens 35 %).', rar: 's' },
  { key: 'adrenal', name: 'Adrenalindrüse', cat: 'def', tags: ['def'], color: 0xff5050, price: 70, desc: 'Unter 40 % LP: +30 % Schaden und +12 % Tempo.', rar: 's' },
  { key: 'notzyste', name: 'Notzyste', cat: 'def', tags: ['def'], color: 0xf0f0ff, price: 110, desc: 'Rettet dich einmal je Stufe mit 35 % LP, danach 2 s unverwundbar. Episch.', rar: 'e' },
  { key: 'tinte', name: 'Tintenwolke', cat: 'def', tags: ['def', 'move'], color: 0x303050, price: 70, desc: 'Bei Treffern (alle 6 s) eine Tintenwolke, die Gegner blendet.', rar: 's' },
  { key: 'zilien', name: 'Zilienkranz', cat: 'move', tags: ['move'], color: 0xe0ffa0, price: 45, desc: 'Schnellere Beschleunigung und Drehung, etwas mehr Tempo.', rar: 'c' },
  { key: 'gasblase', name: 'Gasblase', cat: 'move', tags: ['move', 'def'], color: 0xd0f0ff, price: 45, desc: '+8 % Tempo, halber Rückstoß.', rar: 'c' },
  { key: 'verdau', name: 'Verdauungsdrüse', cat: 'spez', tags: ['spez'], color: 0xc0a060, price: 45, desc: 'Heilt dich mit jeder gefressenen DNA.', rar: 'c' },
  { key: 'chloro', name: 'Chloroplasten-Blatt', cat: 'spez', tags: ['spez'], color: 0x40e060, price: 110, desc: 'Erzeugt dauerhaft DNA aus Licht. Episch.', rar: 'e' },
];
export type Rar = 'c' | 's' | 'e';
const RAR_MAP: Record<string, Rar> = { strom: 's', jet: 's' };
export const rarOf = (key: string): Rar => RAR_MAP[key] ?? ORGANS.find(o => o.key === key)?.rar ?? 'c';
export const RAR_NAME: Record<Rar, string> = { c: 'gewöhnlich', s: 'selten', e: 'episch' };
export const RAR_COL: Record<Rar, string> = { c: '#aab', s: '#6af', e: '#c8f' };
export const ORG = Object.fromEntries(ORGANS.map(o => [o.key, o])) as Record<string, OrganDef>;
export const TIERMULT = [0, 1, 1.6, 2.4];
export type Align = 'nah' | 'fern' | 'zust' | 'def' | 'move' | 'spez';
export const ALIGNS: { key: Align; name: string; start: string; start2?: string; desc: string }[] = [
  { key: 'nah', name: 'Schwarm', start: 'stachel', desc: 'Start: Stachel. Mehr Begleit-Zellen im Angebot.' },
  { key: 'fern', name: 'Fernkampf', start: 'spuck', desc: 'Start: Spuckdrüse. Mehr Fernkampforgane.' },
  { key: 'zust', name: 'Zustände', start: 'gift', desc: 'Start: Giftdrüse. Gift, Blutung und Strom.' },
  { key: 'def', name: 'Verteidigung', start: 'dorn', desc: 'Start: Dornenhaut. Mehr Schutzorgane.' },
  { key: 'move', name: 'Strömer', start: 'ramm', start2: 'jet', desc: 'Start: Rammsporn und Rückstoßdüse. Mehr Bewegungsorgane.' },
  { key: 'spez', name: 'Symbiont', start: 'spuck', start2: 'magnet', desc: 'Start: Spuckdrüse und Magnetorgan. Mehr Spezialorgane.' },
];
export const MAULS = [
  { key: 'pflanze', name: 'Pflanzenfresser', plant: 1, meat: 0, desc: 'Nur Plankton und Algen (100 %). Fleisch liefert nichts.' },
  { key: 'fleisch', name: 'Fleischfresser', plant: 0, meat: 2.5, desc: 'Nur Fleisch (250 %) und kleine Futter-Tierchen. Pflanzen liefern nichts.' },
  { key: 'alles', name: 'Allesfresser', plant: 0.85, meat: 0.85, desc: 'Alles zu 85 %. Muss im Genom freigeschaltet werden.', locked: true },
];
export interface StatMut { key: string; name: string; desc: string; risk?: boolean; kind?: 'risk' | 'key'; w: number; once?: boolean; max?: number; needs?: 'melee' | 'bolt' | 'copy' }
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
  { key: 'risk', name: 'Wilde Mutation', desc: 'Risiko: +45 % Schaden, aber −25 % maximale LP.', risk: true, kind: 'risk', w: 1 },
  { key: 'blutdurst', name: 'Blutdurst', desc: 'Risiko: Jeder Kill heilt 4 LP, aber Heilorgane wirken nur halb.', risk: true, kind: 'risk', w: 1 },
  { key: 'masse', name: 'Pakt der Masse', desc: 'Risiko: +5 Größenpunkte, aber Gegner werden 10 % stärker.', risk: true, kind: 'risk', w: 1 },
  { key: 'klein', name: 'Kleinbleiber', desc: 'Risiko: Gegner rechnen mit einer Klasse weniger, aber 20 % weniger DNA.', risk: true, kind: 'risk', w: 1 },
  { key: 'stpakt', name: 'Dornenpakt', desc: 'Risiko: Berührende Gegner nehmen 40 % deines erlittenen Schadens, du erleidest aber 15 % mehr.', risk: true, kind: 'risk', w: 1 },
  { key: 'ueber', name: 'Überfluss', desc: 'Risiko: Händler bieten ein Organ mehr an, Preise +20 %.', risk: true, kind: 'risk', w: 1 },
  { key: 'symb', name: 'Symbiont', desc: 'Schlüssel: Resonanz reicht 2 Glieder weit, +35 % je Nachbar.', kind: 'key', w: 1, once: true },
  { key: 'giftm', name: 'Giftmischer', desc: 'Schlüssel: Gift +60 % Schaden und 2 s länger.', kind: 'key', w: 1, once: true },
  { key: 'rueck', name: 'Rückkopplung', desc: 'Schlüssel: Jede Reaktion (Kurzschluss, Dampf) verkürzt alle Abklingzeiten um 30 %.', kind: 'key', w: 1, once: true },
  { key: 'brut', name: 'Brutkasten', desc: 'Schlüssel: Zu Beginn jeder Stufe eine Gratis-Kopie für diese Stufe.', kind: 'key', w: 1, once: true },
];
export const ZONES = [
  { name: 'Flachwasser', r: 1100, bg: 0x0b3a52, f: 1 },
  { name: 'Algenwald', r: 2000, bg: 0x0a3a2c, f: 1.25 },
  { name: 'Tiefsee', r: 99999, bg: 0x070b24, f: 1.55 },
];
export const WORLD_R = 2900;
