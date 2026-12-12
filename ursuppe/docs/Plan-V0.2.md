# Ursuppe V0.2 – Umsetzungsplan

Stand: 12.12.2026 · Grundlage: Code `ursuppe/` (Merge PR #4), Konzept Version 3, `docs/Inhaltsliste-V0.2.md`.
Ausführung: **Sonnet mittel**, nur die markierten Etappen **Opus mittel**. Einfache Änderungen kommen zuerst.

## 1 Ziel & Umfang

**Ziel:** Das Spiel fühlt sich runder an (Gegnerdruck fair und lesbar, Treffer spürbar, Waffen treffen verlässlich) und bekommt die Inhalte aus der Inhaltsliste: 48 Organe mit Seltenheit, 8 Evolutionen, 32 Mutationen, Zustände und Reaktionen, mehr Mäuler, Ausrichtungen, Gliedtypen, Gabelungen, Genom-Upgrades und 5 Gegnerarten.

**Nicht Teil:** neue Grafik (weiter Kreise, Linien, Bögen), Ton, Urfresser-Boss, Gegner mit eigenen Organen (Generator aus dem Konzept), Freischalt-Ziele, Artenbuch-Ausbau, Biom 2.

## 2 Bestand

Alles liegt in `ursuppe/src/`. Phaser 3.90, TypeScript strikt, Vite mit Einzeldatei-Build, Vitest.

| Datei | Inhalt |
|---|---|
| `data.ts` (47 Z.) | `ORGANS` (15, Felder key, name, cat, tags, color, price, desc), `TIERMULT`, `ALIGNS` (4, je ein Start-Organ), `MAULS` (3, plant/meat), `STATMUTS` (5), `ZONES` (3, Faktor f 1/1.3/1.7), `WORLD_R` |
| `logic.ts` (24 Z.) | reine Formeln: Klasse, KP, Preise, `enemyBudget = (6+4·kl+0,5·Stufe)·Rolle·Zone`, `enemyHp = 20·KP`, Erbgut |
| `logic.test.ts` | 6 Tests auf `logic.ts` |
| `main.ts` (692 Z.) | alles andere, siehe Fundstellen |

**Fundstellen in `main.ts`** (Zeilen ungefähr):

- 12–17 `Meta` und Speicherung (`localStorage` Schlüssel `ursuppe01`, Zusammenführung mit `defMeta()`, neue Felder sind damit abwärtskompatibel)
- 20–24 Typen `Glied`, `Enemy` (Zustände als Einzelfelder gift/giftDps/blut/blutDps/stun), `Proj`, `Food`
- 25–27 `ROLES`, `ROLEF [0,5 1 1,5 2,5]`, Farben
- 29–37 Spielzustand `S` (inkl. `mods {speed,dna,dmg,hp}`)
- 79–95 Organwirkung: `neighborsWithOrgan`, `groupBonus`, `pw()`, `REACH`, `maxHp`, `armor`, `speedMul`, `boostCost`, `mouthR`, `dnaMul`
- 106–151 Gegner: `mkEnemy`, `hurtEnemy`, `killEnemy`, `spawnEnemyNearPlayer`, `spawnBoss`, `enemyShoot`
- 153–158 `hurtPlayer`
- 161–175 `newRun`, `startStage` (6 Start-Spawns)
- 196–271 Menüs: `startMenu` (Genom), `offerCards` (Mutationsangebot), `organWeight`, `shopPrice`, `shopMenu`, `mutMenu`, `placeOrgan`, `applyMut`, `bossCard`, `gabelMenu`
- 273–362 Editor: `renderEditor` (Reiter Form/Organe/Größe), Rückgängig-Schnappschüsse per JSON, `editorActInner`
- 396–403 `nearestEnemyCirc`, `fireBolt`
- 404–524 `sim()`: Bewegung 406–418, Regeneration/Blase 421–422, Organe 424–451, Kopien 453–460, Geschosse 461–467, Gegner-KI und Angriffe 469–492, Nahrung 495–505, Nachspawnen 506–508, Fortschritt und Tod 510–523
- 533–653 Szene `Main`: Eingabe, `update`, `draw` (Labelpool nur 24 Einträge), `radar`, `hud`
- 690 Testzugang `window.__ur` (S, enemies, addDna, kill, setStage …); Bot-Steuerung über `window.__botDir`

**Befunde (Unstimmigkeiten), nach Priorität:**

1. **Elite doppelt gezählt:** `mkEnemy` multipliziert das Budget mit 1,8 und danach die LP noch einmal mit 1,8. Elite haben dadurch etwa 3,2-fache LP.
2. **Wachsen wird bestraft:** Gegnerbudget +4 je Klasse bei Basis 6, also +67 % Gegner-LP ab Klasse 1. Der Spieler bekommt durch Größe nur LP, keinen Schaden.
3. **Jeder jagt sofort:** Alle Nicht-Beute-Gegner jagen ab 650 px, gespawnt wird bei 650–950 px. Ebenbürtige verhalten sich wie Jäger, und die Spur geht erst bei 1400 px verloren.
4. **Klumpen:** Gegner haben keinen Abstand zueinander und laufen durch den Spielerkörper. Sie stapeln sich im Spieler und machen Dauerkontakt.
5. **Schadensspitzen:** Kontaktschaden kommt je Gegner alle 0,4 s, ohne Gnadenzeit. Mehrere Gegner gleichzeitig ziehen LP ab, ohne dass man reagieren kann.
6. **Dichte:** Gewünschte Gegnerzahl 9 + 2 × Stufe (11 bis 21). Zusammen mit Befund 3 ist das in späten Stufen zu dicht.
7. **Nahkampf ohne Richtung und ohne Rückstoß:** Der Stachel zeigt sichtbar nach vorn, trifft aber rundum. Treffer stoßen nicht weg, deshalb kleben Gegner am Spieler.
8. **Fernkampf verfehlt:** Gezielt wird auf die aktuelle Position ohne Vorhalt, immer auf den nächsten Kreis, auch auf fliehende Beute statt auf den angreifenden Jäger.
9. **Kaum Treffer-Feedback:** `floatText` wird an zwei Stellen mit leerem Text aufgerufen. Eigene Treffer sieht man nur am LP-Balken.
10. **Jäger schießen ohne Vorwarnung.**
11. **Strom lähmt zu stark:** 0,6 s Betäubung bei 1,2 s Takt lähmt ein Ziel zur Hälfte der Zeit.
12. **Preise uneinheitlich:** Aufwerten kostet in der Werkstatt den Grundpreis, beim Händler den Preis mit Klassenfaktor.
13. **Resonanz** zählt jedes Nachbarorgan, laut Konzept nur gleiche Gattung oder gleichen Zustand.
14. **Bosskarte** zieht aus allen Organen, laut Konzept nur seltene und epische.

## 3 Lösungsansatz & Architektur

Zuerst werden nur Zahlen und kleine Regeln an den bestehenden Stellen geändert (Etappen 1–7). Danach baut eine Opus-Etappe die Organwirkung auf **Daten statt Einzelfälle** um (Etappe 8). Jedes Organ bekommt einen Verhaltenstyp und einen Satz Werte. Neue Organe sind danach fast nur Datensätze (Etappen 9–11).

**Organ-Datensatz (ab Etappe 5, erweitert in 8):** `rar` (`c`, `s`, `e`, `evo`), `st` (Zustandstag oder leer, für Resonanz), `t3` (Text des Stufe-III-Effekts), ab Etappe 8 zusätzlich `kind` und `s` (Werte, siehe Anhang). `desc` bleibt ohne Zahlen, damit Balancing die Texte nicht veralten lässt.

**Verhaltenstypen (Etappe 8):** `melee` (Kontakt im Kegel oder rundum, Takt je Gegner), `whip` (Schlag im Bogen nach Takt), `bolt` (Geschoss, Felder für Anzahl, Streuung, Durchdringen, Lenken, Rückkehr, Explosionsfläche, Zustände), `cone` (Kegel vor dem Glied), `aura` (Impuls im Umkreis), `chain` (springender Blitz), `orbit` (kreisende Viren), `mine`, `beam`, `passive` (nur Werte in Funktionen wie `maxHp`, `armor`, `speedMul`) und `special` (eigene Logik). Eine Funktion je Typ in `main.ts`. Die bisherigen `if (key === …)`-Zweige in `sim()` fallen weg.

**Zustände (Etappe 8):** `Enemy` bekommt ein Feld `st` mit Timern und Stärken für gift (mit Stapeln), blut, nass, strom, brennt, zer, weak, mark, blind und stun. Eine Funktion `applyStatus(e, …)` setzt Zustände und prüft dabei die Reaktionen. `hurtEnemy` bekommt ein Optionsobjekt (Quelle `melee`/`shot`/`aura`/`dot`, Zustände, Betäubung, Rückstoß samt Richtung). Schadensmultiplikatoren für zerfressen und markiert sowie Kritische Treffer liegen zentral in `hurtEnemy`.

**Reine Logik** wie Gegnerwerte, Gewichte nach Seltenheit, Zielvorhalt und Kegelprüfung kommt nach `logic.ts` und bekommt Tests in `logic.test.ts`.

## 4 Offene Entscheidungen

Für jede Frage gibt es eine Empfehlung. Ohne Antwort gilt die Empfehlung.

1. **Nahkampf nur in Zeigrichtung** (Stachel, Haken, Kiefer, Stoßzahn, Rammsporn, Zange)? Empfehlung: ja, ±70°, wie im Konzept. Folge: Ein Stachel am Schwanz trifft Verfolger, am Kopf trifft er beim Rammen.
2. **Veröffentlichen:** Soll jeder Zwischenstand sofort unter dem geteilten Link erscheinen? Empfehlung: Nein. Ein eigener Testlink bis Etappe 17, danach ersetzt V0.2 den bestehenden Link.
3. **Am Stück arbeiten?** Empfehlung: Etappen 1–4 am Stück, danach Prüfpunkt A (du testest auf dem A54), dann 5–17 am Stück mit einer Testversion am Ende.
4. **Spielstand:** Erbgut und Genom bleiben erhalten (gleicher Speicherschlüssel, neue Felder mit Standardwert). Empfehlung: ja.

**Stolperfallen für den Ausführenden**

- `Glied` wird für Rückgängig per JSON kopiert. Neue Felder müssen einfache Werte sein.
- Im Labelpool in `draw()` gibt es nur 24 Texte. Für Schadenszahlen auf 40 erhöhen und Zahlen je Gegner sammeln (alle 0,3 s eine Zahl), sonst flackert es.
- `enemies` werden ab 2000 px Abstand gelöscht. Neue Gegnerarten wie die Kolonie brauchen dieselbe Regel.
- Evolutions-Organe (`rar: 'evo'`) dürfen nie in normalen Angeboten, Mutationen oder der Bosskarte erscheinen.
- Stufe ist auf 3 gedeckelt (`placeOrgan`). Evolutionen ersetzen das Organ am selben Glied und bleiben auf Stufe 3.
- Händlerangebote werden je Station als Schlüssel gespeichert (`st.offers`). Eine Evolutionskarte kommt als zusätzliches Angebot dazu und nicht in diese Liste.
- Tippen-Modus: Geschoss-, Kegel-, Ketten-, Strahl- und Minenorgane feuern nur bei Tippen. Aura-, Orbit- und Passivorgane wirken immer, Nahkampf nur während `S.strike`.
- Kopien kopieren nur `bolt`-Organe (wie bisher Fernkampf) und den ersten Nahkampf-Kontakt.

## 5 Etappen

Jede Etappe endet mit `npm test` und `npm run build` ohne Fehler. Das gilt als Teil jedes Prüfkriteriums und wird unten nicht wiederholt. Startwerte stehen im Anhang.

### Etappe 1 – Gegnerwerte und Dichte (Sonnet mittel)
- **Ziel:** Befunde 1, 2, 6 beheben, Zonen milder.
- **Dateien:** `logic.ts`, `logic.test.ts`, `data.ts` (ZONES), `main.ts` (ROLEF, `mkEnemy`, `startStage`, Nachspawnen in `sim`).
- **Schritte:** Neue Formeln aus Anhang A1 in `logic.ts` (`enemyBudget`, `enemyHp` mit ungerundetem Budget, `enemyContact`, `enemyShotDmg`, `enemyWant`). `mkEnemy` nutzt sie. Elite-Faktor nur einmal anwenden. ROLEF und Zonenfaktoren laut Anhang. Start-Spawns 5. Spieler-Schaden +5 % je Klasse in `dmgMul`.
- **Prüfkriterium:** Tests prüfen: Elite-LP = 1,6 × normale LP; Ebenbürtig Klasse 0 Stufe 1 Zone 1 hat 108 LP; `enemyWant(1)` = 9, `enemyWant(6)` = 16.
- **Abhängig von:** –

### Etappe 2 – Gegnerverhalten (Sonnet mittel)
- **Ziel:** Befunde 3, 4, 5.
- **Dateien:** `main.ts` (`sim` Gegner-KI, Kontaktschaden, `hurtPlayer`).
- **Schritte:** Aggro-Radius je Rolle (Anhang A1), Ebenbürtige grasen sonst umher und werden durch eigenen Treffer wach (`alert`). Spur verlieren über 1100 px (nicht bei Bossen). Abstand zwischen Gegnerköpfen: überlappende Köpfe auseinanderschieben. Kollision mit dem Spieler: Gegnerkreise werden aus Spielergliedern herausgeschoben. Kontaktschaden je Gegner alle 0,5 s, dazu globale Gnadenzeit 0,15 s nach jedem Kontakttreffer.
- **Prüfkriterium:** Im Browser liegen nach 30 s Stufe 1 keine zwei Gegner deckungsgleich und kein Gegner im Spielerkörper. Ebenbürtige in 500 px Abstand jagen nicht. Werden sie angeschossen, jagen sie.
- **Abhängig von:** 1

### Etappe 3 – Treffer-Feedback (Sonnet mittel)
- **Ziel:** Befund 9 und Spielgefühl beim Getroffenwerden.
- **Dateien:** `main.ts` (`hurtPlayer`, `hurtEnemy`, `killEnemy`, `draw`), `index.html` (Overlay für roten Rand).
- **Schritte:** Schadenszahlen je Gegner sammeln und alle 0,3 s anzeigen (Labelpool 40). Leere `floatText`-Aufrufe entfernen. Spielertreffer: roter Bildrand (CSS-Overlay mit kurzem Ausblenden), leichtes Kamerawackeln, Rückstoß des Spielers vom Gegner weg. Kill: kurzer heller Ring an der Stelle (Liste mit Timern, in `draw` als Kreis). Strom-Betäubung laut Anhang (Befund 11).
- **Prüfkriterium:** Sichtprüfung im Browser: Zahlen erscheinen über getroffenen Gegnern ohne Flackern. Ein Kontakttreffer zeigt Rand, Wackeln und Rückstoß. Ein Kill zeigt einen Ring.
- **Abhängig von:** 2

### Etappe 4 – Waffenhandling (Sonnet mittel)
- **Ziel:** Befunde 7, 8, 10, Entscheidung 1.
- **Dateien:** `logic.ts` (+ Tests: `leadAngle`, `inCone`), `main.ts` (Organe in `sim`, `nearestEnemyCirc`, Gegnerangriffe).
- **Schritte:** Vorhalt: Zielwinkel aus Gegnerposition, -geschwindigkeit und Geschosstempo (reine Funktion). Zielvorrang: Gegner, die dich jagen, zählen als 150 px näher. Nahkampf-Kegel ±70° für Stachel und Haken (Sichel und Dorn rundum). Rückstoß bei Nahkampftreffern. Jäger: 0,35 s Vorwarnung vor dem Schuss (Gegner blinkt orange) und Ausfall auf kurze Distanz (Ausholen, Sprung, Abkühlung laut Anhang).
- **Prüfkriterium:** Tests für `leadAngle` (stehendes Ziel = direkter Winkel) und `inCone`. Im Browser trifft die Spuckdrüse fliehende Beute mehrmals hintereinander. Ein Stachel am Kopf trifft einen Gegner hinter dem Kopf nicht.
- **Abhängig von:** 3
- **→ Prüfpunkt A:** Testversion bauen, auf Testlink veröffentlichen, Sebastian testet auf dem A54.

### Etappe 5 – Seltenheit und Angebote (Sonnet mittel)
- **Ziel:** Seltenheit für die 15 bestehenden Organe, Befunde 12, 13, 14.
- **Dateien:** `data.ts`, `logic.ts` (+ Test `rarityWeight`), `main.ts` (`organWeight`, `offerCards`, `shopMenu`, `bossCard`, `renderEditor`, `pw`, `neighborsWithOrgan`).
- **Schritte:** Felder `rar`, `st` und `t3` ergänzen (Werte laut Inhaltsliste: Zitterorgan und Rückstoßdüse selten, Rest gewöhnlich). Gewicht = Ausrichtung × Seltenheit. Episch erst ab Stufe 2 im Laden. Bosskarte nur aus selten und episch. Karten zeigen die Seltenheit farbig an (gewöhnlich grau, selten blau, episch violett) und nennen den Stufe-III-Effekt. Werkstatt-Aufwerten nutzt `shopPrice`. Resonanz nur bei gleicher Gattung oder gleichem `st`.
- **Prüfkriterium:** Test: In 10 000 gezogenen Angeboten erscheint selten etwa 0,45-mal so oft wie gewöhnlich (Toleranz ±0,08). Werkstatt- und Händlerpreis fürs Aufwerten sind gleich.
- **Abhängig von:** – (nach 4, gleiche Datei)

### Etappe 6 – Kleine Auswahlsysteme (Sonnet mittel)
- **Ziel:** 3 Mäuler, 2 Gabelungen, 2 Genom-Upgrades, 2 Gliedtypen, 1 Gliedform.
- **Dateien:** `data.ts` (MAULS um `mouth`, `meatHeal`, `dropMul` erweitern), `main.ts` (`mouthR`, Nahrung in `sim`, `killEnemy`, `gabelMenu`, Klick-Handler `gab`, `startMenu`, `Meta`, `kpMax`, `speedMul`, `pw`, `renderEditor`, `editorActInner`, `draw`).
- **Schritte:** Werte laut Anhang A3. Gabelung zeigt 2 zufällige von 4. Genom: Körperplan (+2 KP je Stufe, bis 3), Mutagen (bis 3, wirkt auf Seltenheitsgewicht). Typ-Knopf wechselt zyklisch durch 5 Typen, Form-Knopf durch 4 Formen. Flosse wird als schmales Oval gezeichnet, Drüse und Nerv mit eigener Farbe.
- **Prüfkriterium:** Alle neuen Optionen sind im Menü wählbar und zeigen Wirkung (Filtrierer: sichtbar größerer Ansaugradius; Nerv: Organ feuert schneller, an der Abklingzeit messbar). Alter Spielstand lädt ohne Fehler.
- **Abhängig von:** –

### Etappe 7 – Normale und einmalige Mutationen (Sonnet mittel)
- **Ziel:** 22 Mutationen laut Inhaltsliste, Abschnitt 3.
- **Dateien:** `data.ts` (STATMUTS um `w` Gewicht und `once` erweitern), `main.ts` (`S.mods` erweitern, `applyMut`, betroffene Wertefunktionen, `hurtPlayer`, `killEnemy`, `stageDone`).
- **Schritte:** Jede Mutation ist ein Feld in `S.mods`, das genau eine bestehende Stelle beeinflusst (Anhang A4). Mutationen, die Zustände oder Reaktionen brauchen (Katalysator, Wundbrand, Leitfähigkeit), wirken zunächst auf Gift und Blutung bzw. Strom-Betäubung und werden in Etappe 8 an das Zustandssystem angeschlossen. Einmalige Mutationen verschwinden nach der Wahl aus dem Angebot.
- **Prüfkriterium:** Für jede Mutation lässt sich die Wirkung über `window.__ur` nach der Wahl am betroffenen Wert ablesen (Liste im Bericht).
- **Abhängig von:** 5

### Etappe 8 – Organ-Engine, Zustände, Reaktionen (**Opus mittel**)
- **Ziel:** Organe datengetrieben (Abschnitt 3), Zustandssystem und 5 Reaktionen. Die 15 Organe verhalten sich danach wie nach Etappe 4.
- **Dateien:** `data.ts`, `main.ts` (`Enemy`, `hurtEnemy`, `sim` Organe/Geschosse/Gegner-Zustände, `draw` Zustandsringe), `logic.ts` (+ Tests zur Reaktionsentscheidung).
- **Schritte:** Typen und Werte laut Anhang A2 für die 15 Organe. Eine Funktion je Verhaltenstyp. `Proj` erhält Felder für Durchdringen, Lenken, Rückkehr, Explosion und Zustände. Zustände als `st` am Gegner, Reaktionen in `applyStatus`, jede Reaktion zeigt einmal je Gegner ihren Namen als Text. Zustandsringe in eigenen Farben (wie bisher Gift und Blut). Mutationen aus Etappe 7 an Zustände anschließen.
- **Prüfkriterium:** Tests: Strom auf Nass ergibt Kurzschluss, Gift auf Blutung ergibt Blutvergiftung, Brennt auf Nass ergibt Dampfexplosion. Im Browser treffen alle 15 Organe wie vorher (Stichprobe mit Bot-Lauf je Ausrichtung).
- **Abhängig von:** 4, 5, 7

### Etappe 9 – Neue Organe: Nahkampf, Verteidigung, Bewegung, einfache Spezial (Sonnet mittel)
- **Ziel:** Beißkiefer, Peitschenfaden, Rammsporn, Saugnapf, Zangenarm, Stoßzahn, Zellwasser, Flimmerhaut, Adrenalindrüse, Zilienkranz, Gasblase, Verdauungsdrüse, Augenfleck.
- **Dateien:** `data.ts`, `main.ts` (Wertefunktionen, `hurtPlayer`, Kamera-Zoom für Augenfleck, `radar`).
- **Schritte:** Datensätze laut Anhang A2. Passive Werte in `maxHp`, `speedMul`, `armor` und neuen Funktionen `dodgeChance` und `accelMul`. Peitsche: Stärke nach Zahl der Glieder bis zum Kopf. Augenfleck: Zoom-Faktor in `setZoom`/`update`, Radar zeigt Jäger und Elite.
- **Prüfkriterium:** Jedes Organ über `window.__ur` anbauen, im Browser Wirkung sichtbar (Bericht mit Liste ✓).
- **Abhängig von:** 8

### Etappe 10 – Neue Organe: Fernkampf und Zustände (Sonnet mittel)
- **Ziel:** Nadelschuss, Säurespritzer, Sporenwerfer, Thermodrüse, Zielknospe, Bumerangkeim, Blitzkette, Phagenschwarm, Lichtstrahl, Schleimhülle, Elektroorgan, Nervengift, Leuchtköder.
- **Dateien:** `data.ts`, `main.ts` (Verhaltensfunktionen aus Etappe 8, `draw` für Minen, Orbit, Strahl, Kegel, Aura-Puls).
- **Schritte:** Nur Datensätze und die je Typ nötigen Zeichnungen. Blitzkette und Lichtstrahl als Linien, Phagen als kleine Kreise, Kegel und Aura als kurz aufblitzende Bögen und Ringe.
- **Prüfkriterium:** Wie Etappe 9. Zusätzlich: Schleimhülle + Elektroorgan lösen im Spiel Kurzschluss aus, Thermodrüse + Schleimhülle lösen Dampfexplosion aus.
- **Abhängig von:** 8

### Etappe 11 – Sonderorgane (Sonnet mittel, Eisack **Opus mittel**)
- **Ziel:** Notzyste, Tintenwolke, Parasitenkapsel, Chloroplasten-Blatt, Brutbeutel, Spiegelkern, Eisack.
- **Dateien:** `data.ts`, `main.ts` (`hurtPlayer` für Notzyste, `killEnemy` für Parasit, Kopien-Obergrenze im Editor, neue Liste `allies` für Larven).
- **Schritte:** Notzyste je Stufe zurücksetzen (`startStage`). Tintenwolken als Liste mit Timern; Gegner darin bekommen `blind`. Kopien-Obergrenze 3 + Brutbeutel. Larven als eigene kleine Einheiten mit LP, die das nächste Ziel jagen und Kontaktschaden machen.
- **Prüfkriterium:** Notzyste rettet genau einmal je Stufe. Geblendete Gegner jagen nicht. Larven erscheinen, kämpfen und verschwinden nach Ablauf.
- **Abhängig von:** 8

### Etappe 12 – Neue Ausrichtungen (Sonnet mittel)
- **Ziel:** Strömer und Symbiont.
- **Dateien:** `data.ts` (`Align`, `ALIGNS.start` als Liste), `main.ts` (`resetBody`, `organWeight`).
- **Schritte:** Start-Organe auf Kopf und zweitem Glied. Strömer bevorzugt Gattung Bewegung, Symbiont Spezial (×2).
- **Prüfkriterium:** Beide wählbar, Start-Organe sitzen richtig, Händlerangebote bevorzugen die Gattung (Test über 1000 Ziehungen).
- **Abhängig von:** 9 (Rammsporn), 5

### Etappe 13 – Risiko- und Schlüsselmutationen (Sonnet mittel)
- **Ziel:** 6 Risiko- und 4 Schlüsselmutationen.
- **Dateien:** `data.ts`, `main.ts` (`offerCards`, `mutMenu` rote vierte Karte, Schlüssel-Karte, Wirkungsstellen).
- **Schritte:** Risiko ab Stufe 2 mit 25 % Chance als vierte rote Karte. Schlüssel ab Stufe 3 mit 25 % Chance anstelle einer Karte, höchstens 2 je Run. Wirkungen laut Anhang A4.
- **Prüfkriterium:** Angebotsregeln per Test, Wirkungen am Wert ablesbar.
- **Abhängig von:** 8

### Etappe 14 – Evolutionen (Sonnet mittel)
- **Ziel:** 8 Evolutionen.
- **Dateien:** `data.ts` (`evo: { from, req }`), `main.ts` (`shopMenu` Zusatzkarte, Klick-Handler, Bedingungsprüfung).
- **Schritte:** Bedingung prüfen, Karte für Kaufpreis laut Anhang anzeigen, Organ am selben Glied ersetzen (Stufe 3).
- **Prüfkriterium:** Für jede Evolution lässt sich die Bedingung per `window.__ur` herstellen, und die Karte erscheint beim nächsten Händler.
- **Abhängig von:** 9, 10, 11, 7

### Etappe 15 – Neue Gegnerarten (Sonnet mittel)
- **Ziel:** Stachelkugel, Virenschwarm, Elektroqualle, Panzerwurm, Kolonie.
- **Dateien:** `main.ts` (`Enemy.kind`, `mkEnemy`, `spawnEnemyNearPlayer`, KI und Angriffe in `sim`, `draw`).
- **Schritte:** Werte und Auftreten laut Anhang A1. Elektroqualle zeigt vor der Entladung einen wachsenden Ring. Panzerwurm nimmt von vorn wenig Schaden (Kegelprüfung aus Etappe 4).
- **Prüfkriterium:** `window.__ur.setStage(n)` für Stufe 1, 3, 4, 5: Die Arten erscheinen ab ihrer Stufe und verhalten sich wie beschrieben.
- **Abhängig von:** 4, 8

### Etappe 16 – Gesamtbalancing mit Probelauf (**Opus mittel**)
- **Ziel:** Werte aufeinander abstimmen.
- **Dateien:** `data.ts`, `logic.ts`, Prüfskript `tools/balance.mjs` (Playwright, nicht im Build).
- **Schritte:** Bot-Läufe je Ausrichtung messen: Zeit bis zum Kill je Rolle, erlittener Schaden pro Minute, Dauer je Stufe, DNA je Stufe. Zielwerte: Beute unter 1,5 s, Ebenbürtig 4–6 s, Elite 10–15 s, Boss 30–45 s mit typischem Build. Stufe 1–2 je 60–90 s. Ein Stufe-1-Run endet ohne Fehlspiel nicht vor Stufe 3. Organe mit DPS deutlich außerhalb ihrer Seltenheitsklasse (gewöhnlich ≈ 1, selten ≈ 1,3, episch ≈ 1,7) anpassen.
- **Prüfkriterium:** Messtabelle vorher/nachher im Bericht, alle Zielwerte im Bereich.
- **Abhängig von:** 1–15

### Etappe 17 – Abschluss und Veröffentlichung (Sonnet mittel)
- **Ziel:** V0.2 bereitstellen.
- **Dateien:** `README.md`, `index.html` (Titel V0.2), `docs/Inhaltsliste-V0.2.md`.
- **Schritte:** Inhaltsliste mit dem Code abgleichen. Artifact „Ursuppe V0.1 (spielbare Demo)“ (`ab2d69eb-1866-4b98-a219-411f09d4b539`) per Republish mit `dist/index.html` aktualisieren, Titel auf V0.2. Pull Request im Repo. Memory-Notiz zum Projekt fortschreiben.
- **Prüfkriterium:** Geteilter Link zeigt V0.2, PR offen, Bericht mit Prüfliste ✓ und dem, was auf dem A54 zu testen ist.
- **Abhängig von:** 16

**Parallel möglich:** Inhaltlich sind 5, 6, 7 unabhängig von 1–4, ebenso 9, 10, 11, 13, 15 untereinander. Weil fast alles in `main.ts` liegt, ist die Reihenfolge oben trotzdem empfohlen.

---

## Anhang – Startwerte (werden in Etappe 16 abgestimmt)

### A1 Gegner

| Wert | Start |
|---|---|
| Rollenfaktor | Beute 0,4 · Ebenbürtig 1 · Jäger 1,5 · Titan 2,5 |
| Budget | (6 + 2,5 × Klasse + 0,6 × (Stufe − 1)) × Rolle × Zone × Gefahr |
| Elite | Budget × 1,6 (nur einmal) |
| LP | 18 × Budget (ungerundet) |
| Kontaktschaden je s | [3, 8, 11, 16][Rolle] × (1 + 0,1 × Kl.) × (1 + 0,08 × (Stufe − 1)) × √Zone × Gefahr; Takt 0,5 s; Gnadenzeit 0,15 s |
| Schuss | 7 × (1 + 0,1 × Kl.) × (1 + 0,06 × (Stufe − 1)) × Gefahr, Tempo 230, Takt 2,2 s, Vorwarnung 0,35 s |
| Zonenfaktor | 1 · 1,25 · 1,55 |
| Dichte | 7 + 1,5 × Stufe; Start-Spawns 5 |
| Aggro | Jäger 600 · Ebenbürtig 320 oder nach Treffer · Titan 450 · Spur verloren > 1100 · Beute flieht ab 260 |
| Jäger-Ausfall | unter 170 px: 0,4 s ausholen, 0,35 s Sprung mit 2,6-fachem Tempo, 3 s Abkühlung |
| Spieler | Schaden +5 % je Klasse; Rückstoß bei Kontakttreffer 140; Kamerawackeln 80 ms |
| Stachelkugel | ab Stufe 1, 8 % der Spawns, treibt langsam, jagt nie, Kontakt wie Jäger, LP wie Ebenbürtig |
| Virenschwarm | ab Stufe 3, 10 %, 6 Einheiten, je LP wie halbe Beute, Tempo 170, Kontakt wie Beute × 1,5 |
| Elektroqualle | ab Stufe 4 (Tiefsee ab 2), 8 %, langsam, alle 3 s Ring (0,8 s Vorwarnung) Radius 110, Schaden wie Schuss × 1,5 |
| Panzerwurm | ab Stufe 5, 6 %, 8 Segmente, von vorn (±60°) nur 30 % Schaden, rammt mit Ausfall |
| Kolonie | ab Stufe 5, 4 %, stationär, LP wie Titan, alle 6 s eine Beute oder Ebenbürtig (höchstens 4 lebend) |

### A2 Organe (Stufe I; Stufe II/III über TIERMULT 1 / 1,6 / 2,4 auf Schaden, Heilung, Rüstung, Schild)

Seltenheit: Gewicht 1 / 0,45 / 0,16, Mutagen +20 % (selten) bzw. +35 % (episch) je Stufe. Preise: gewöhnlich 40–55, selten 65–80, episch 110–130, Evolution 60 × (1 + 0,25 × Klasse). Nahkampfkegel ±70°, wenn nicht anders angegeben. „Takt“ bei Nahkampf = Abklingzeit je Gegner.

| Organ | Typ | Selt. | Preis | Startwerte | Stufe III |
|---|---|---|---|---|---|
| Stachel | melee | c | 40 | 16 Schaden, Takt 0,5, Reichweite 22 | Blutung 5/s |
| Sichelklinge | melee rundum | c | 50 | 9, Takt 0,4, Reichweite 30, Rückstoß 140 | Reichweite +10, Blutung 3/s |
| Hakenstachel | melee | c | 50 | 10, Takt 0,5, Reichweite 20, Blutung 5/s | Blutung doppelt |
| Beißkiefer | melee ±45° | c | 45 | 30, Takt 1,0, Reichweite 14, heilt 30 % | Blutung 6/s |
| Peitschenfaden | whip | c | 50 | 10 + 4 je Glied zum Kopf, Takt 1,4, Reichweite 46, Bogen ±45° | Bogen ±90° |
| Rammsporn | melee ±50° | s | 70 | 8 + 0,1 × Tempo, Takt 0,45, Reichweite 18, Rückstoß 220 | Boost-Treffer betäuben 0,5 s |
| Saugnapf | melee rundum | s | 70 | 5 alle 0,25 s, Reichweite 16, heilt 50 %, Nass | heilt 75 % |
| Zangenarm | melee ±55° | s | 75 | Betäubung 1,0 s + 26 Schaden, Takt 2,2, Reichweite 26 | Betäubung 1,5 s, Schwachstelle gratis |
| Stoßzahn | melee ±30° | s | 75 | 55, Takt 1,8, Reichweite 30, Rückstoß 320 | Betäubung 0,6 s |
| Spuckdrüse | bolt | c | 40 | 16, Takt 0,6, Reichweite 380, Tempo 440 | durchdringt 1 |
| Streudrüse | bolt | c | 55 | 3 × 10, Streuung 0,22, Takt 1,3, Reichweite 300 | 5 Geschosse |
| Nadelschuss | bolt | c | 50 | 9, Takt 0,35, Tempo 620, durchdringt 1, Reichweite 420 | durchdringt 3, Blutung 3/s |
| Säurespritzer | cone | s | 65 | 14, Takt 1,6, Reichweite 110, Bogen ±45°, Zerfressen 4 s | springt im Umkreis 60 über |
| Sporenwerfer | mine | s | 70 | 30, alle 3,2 s, Fläche 55, Gift 4/s, hält 12 s, höchstens 5 | Fläche × 1,5 |
| Thermodrüse | bolt | s | 70 | 12, Takt 2,0, Tempo 300, Explosion 45, Brennt 6/s 3 s | Explosion × 1,5 |
| Zielknospe | bolt lenkend | s | 70 | 22, Takt 1,1, Tempo 260, Lenkung 4 rad/s, Reichweite 480 | 2 Knospen |
| Bumerangkeim | bolt Rückkehr | s | 70 | 18, Takt 1,6, Reichweite 260, durchdringt alle | 2 Keime im Fächer |
| Blitzkette | chain | e | 120 | 22, Takt 2,6, Reichweite 260, 4 Sprünge à 140, Strom | 6 Sprünge |
| Phagenschwarm | orbit | e | 120 | 3 Viren, Radius 48, 9 Schaden, Takt 0,35 je Gegner | 5 Viren, Gift |
| Lichtstrahl | beam | e | 130 | 18/s, Reichweite 230, +60 %/s auf gleichem Ziel bis × 3 | bis × 4 |
| Giftdrüse | bolt | c | 50 | 5, Takt 0,9, Gift 5/s je Stapel, 3 Stapel, 4 s | 5 Stapel |
| Schleimhülle | aura | c | 50 | Radius 60, alle 0,5 s Nass 5 s (−40 % Tempo, −15 % Schaden) | −25 % Schaden |
| Zitterorgan | chain 1 Ziel | s | 70 | 14, Takt 1,2, Reichweite 190, Strom-Betäubung 0,35 s | springt auf 2. Ziel |
| Elektroorgan | aura | s | 75 | 18, alle 2,8 s, Radius 85, Strom | 2. Impuls nach 0,5 s |
| Nervengift | bolt | s | 65 | 8, Takt 1,0, Geschwächt 4 s (−30 % Schaden, −20 % Tempo) | Geschwächte +15 % Schaden |
| Leuchtköder | aura | s | 65 | Radius 160, Markiert (+15 % Schaden) | markierte Jäger schießen nicht |
| Parasitenkapsel | special | s | 70 | vergifteter Gegner platzt: Wolke 70, 2 Giftstapel | Wolke setzt Blutung 3/s |
| Panzerplatte | passive | c | 40 | Rüstung 3 | wirft 10 % zurück |
| Dornenhaut | passive | c | 45 | Rüstung 1,5, Angreifer nimmt 6 + 30 % des Kontaktschadens | Blutung 4/s zurück |
| Regenerationszelle | passive | c | 50 | 1,2 LP/s | × 2 nach 3 s ohne Treffer |
| Schutzblase | passive | c | 55 | Schild 30, lädt 8/s nach 2,5 s ohne Treffer | Druckwelle 20 Schaden, Rückstoß |
| Zellwasser | passive | c | 45 | +35 max. LP, −3 % Tempo | Stufenbeginn: +25 % LP geheilt |
| Flimmerhaut | passive | s | 70 | 12 % Ausweichen (höchstens 35 %) | nach Ausweichen 1 s +20 % Tempo |
| Adrenalindrüse | passive | s | 70 | unter 40 % LP: +30 % Schaden, +12 % Tempo | Schwelle 50 %, 10 LP Heilung (alle 20 s) |
| Notzyste | special | e | 110 | 1 × je Stufe: überlebt mit 35 % LP, 2 s unverwundbar, Rückstoß rundum | 2 × je Stufe |
| Geißel | passive | c | 40 | +12 % Tempo | +15 % Beschleunigung |
| Zilienkranz | passive | c | 45 | +35 % Beschleunigung und Drehung, +5 % Tempo | Drehung sofort |
| Gasblase | passive | c | 45 | +8 % Tempo, −50 % Rückstoß | weitere +8 % Tempo |
| Rückstoßdüse | passive | s | 65 | Boost wie bisher | Boost-Kosten −30 % |
| Tintenwolke | special | s | 70 | Boost: alle 0,15 s Wolke Radius 50, 2 s; ohne Düse bei Treffer (alle 6 s); Geblendet 1,5 s | Tinte gibt 1 Giftstapel |
| Magnetorgan | passive | c | 45 | wie bisher | zieht Genkapseln im Bild an |
| Fresslippe | passive | c | 50 | wie bisher | Kill +2 DNA |
| Verdauungsdrüse | passive | c | 45 | 0,4 LP je gefressene DNA | Fleisch × 2 |
| Augenfleck | passive | c | 40 | Zoom −8 / −14 / −20 % je Stufe, Radarpfeile zu Jägern und Elite | Pfeile zu allen Gegnern |
| Chloroplasten-Blatt | passive | e | 110 | 0,8 DNA/s × Stufenfaktor | × 2 im Flachwasser |
| Eisack | special | e | 120 | alle 18 s Larve, 10 s, 40 LP, 10 Schaden alle 0,5 s, Tempo 200 | alle 11 s |
| Brutbeutel | special | e | 120 | +1 Kopienplatz und 1 Gratis-Kopie | 1 weitere Gratis-Kopie |
| Spiegelkern | special | e | 130 | Kopien 100 % statt 50 % | Kopien feuern 0,25 s später ein zweites Mal |

**Evolutionen** (ersetzen das Organ, Stufe III bleibt): Todessichel (Reichweite × 1,6, Blutung 6/s), Gewitterzelle (Radius × 1,4, macht vor dem Strom nass), Lanzenkopf (im Boost × 2 Schaden, Betäubung 0,8 s für alle Getroffenen), Blutsauger (Überheilung als Schild bis 50), Geißelkönig (Bogen rundum, Betäubung 0,4 s), Brutkammer (Larven dauerhaft, höchstens 3), Sporenhagel (5 Geschosse, Streuung 0,18, durchdringt 2), Giftsee (Treffer hinterlassen Pfütze Radius 40, 4 s, 1 Giftstapel/s).

### A3 Auswahlsysteme

| Option | Startwerte |
|---|---|
| Filtrierer | Pflanze 1,15, Fleisch 0,3, Ansaugradius +12 |
| Aasfresser | Pflanze 0,4, Fleisch 1,3, Fleischbrocken × 1,5 |
| Räubermaul | Pflanze 0,6, Fleisch 1,2, 0,5 LP je Fleisch-DNA |
| Strömer | Start Rammsporn (Kopf) + Rückstoßdüse |
| Symbiont | Start Spuckdrüse (Kopf) + Magnetorgan |
| Drüse | Organ darauf +15 % Wirkung, Zustände +20 % Dauer, +1 KP |
| Nerv | Organ darauf −12 % Abklingzeit, +1 KP |
| Flosse | +6 % Tempo, +10 % Drehung, +1 KP |
| Algenblüte | Pflanzen-DNA +40 %, doppelt so viele Algen |
| Jagdrevier | Jäger-Anteil +15 Prozentpunkte, Fleisch × 1,5, Eliten +1 |
| Körperplan | +2 KP je Stufe, 3 Stufen, 30 × (Stufe + 1) Erbgut |
| Mutagen | 3 Stufen, 35 × (Stufe + 1) Erbgut |

### A4 Mutationen

| Mutation | Wirkung je Stapel | Gewicht |
|---|---|---|
| Zähe Haut | +20 % LP, heilt 30 | 0,6 |
| Flinke Zellen | +8 % Tempo | 0,6 |
| Gieriges Maul | +15 % DNA | 0,6 |
| Kräftige Enzyme | +12 % Schaden | 0,6 |
| Signalproteine | −8 % Abklingzeit | 0,5 |
| Ribosomen | +0,6 LP/s | 0,5 |
| Mitochondrien | +30 % Energieladung, Boost −10 % | 0,4 |
| Zytoskelett | +2 Rüstung, −30 % Rückstoß | 0,5 |
| Reizverstärker | +18 % Nahkampf | 0,5 |
| Langer Hals | +18 % Reichweite und Flugdauer | 0,5 |
| Doppelkammer | +1 Geschoss je `bolt`-Organ, höchstens 2 | 0,2 |
| Katalysator | Zustände +25 % Dauer | 0,4 |
| Wundbrand | Blutung +40 % | 0,4 |
| Leitfähigkeit | Kurzschluss-Radius +60, Strom-Betäubung +0,15 s | 0,3 |
| Resonator | Resonanz +10 % je Nachbar | 0,4 |
| Narbengewebe | nach Treffer 1 s −30 % Schaden | 0,4 |
| Jägerinstinkt | Kill +3 DNA | 0,5 |
| Speicherzellen | Stufenende +10 % DNA, höchstens 40 | 0,4 |
| Kernteilung | Kopien +20 Prozentpunkte | 0,3 (nur mit Kopie) |
| Volltreffer | +10 % Chance auf doppelten Schaden | 0,3 |
| Glykokalyx (einmalig) | blockt alle 10 s einen Treffer | 0,3 |
| Chemotaxis (einmalig) | Ansaug- und Magnetradius +40 % | 0,4 |
| Wilde Mutation (Risiko) | +45 % Schaden, −25 % LP | – |
| Blutdurst (Risiko) | Kill heilt 4 LP, Organ-Heilung × 0,5 | – |
| Pakt der Masse (Risiko) | +5 Größenpunkte, Gegnerbudget × 1,1 | – |
| Kleinbleiber (Risiko) | Gegner rechnen mit Klasse − 1, DNA × 0,8 | – |
| Stachelpakt (Risiko) | 40 % Kontaktschaden zurück, erlittener Schaden × 1,15 | – |
| Überfluss (Risiko) | +1 Händlerangebot, Preise × 1,2 | – |
| Symbiont (Schlüssel) | Resonanz bis 2 Glieder weit, +35 % je Nachbar | – |
| Giftmischer (Schlüssel) | Gift bis 8 Stapel, je Stapel +10 % | – |
| Rückkopplung (Schlüssel) | Reaktion: Restabklingzeit aller Organe −30 % | – |
| Brutkasten (Schlüssel) | Stufenbeginn: 1 Gratis-Kopie für diese Stufe | – |
