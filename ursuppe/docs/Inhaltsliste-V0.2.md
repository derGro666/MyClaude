# Ursuppe V0.2 – Inhaltsliste

> **Änderung 13.12.:** Nahkampforgane sind jetzt Begleit-Zellen (Drohnen, Reichweite etwa ⅓ der Projektilwaffen). Siehe `Begleitzellen-Konzept.md`. Wo hier „Kegel“, „Zeigrichtung“ oder „Kontakt“ für Nahkampf steht, gilt das neue Konzept.


Überarbeitete Liste aller wählbaren Inhalte. Sie enthält bewusst **keine exakten Werte**. Die Startwerte für die Umsetzung stehen im Anhang von `Plan-V0.2.md` und werden in Etappe 16 gemeinsam ausbalanciert.

**Leitlinien der Überarbeitung**

- Jedes Organ ändert, *wie* man spielt (Abstand, Ausrichtung des Körpers, Timing, Platzierung am Körper), nicht nur eine Zahl.
- Organe reden miteinander über **Zustände** und **Reaktionen**. So entstehen Builds statt Einzelteile.
- Starke Organe sind **selten** oder **episch**: Sie erscheinen seltener und kosten mehr.
- Stufe III bringt immer einen sichtbaren Sondereffekt.
- Keine aufwändigen Grafiken: Kreise, Linien, Bögen, Farbringe.
- Status: **B** = gibt es schon (wird angepasst), **K** = aus dem Konzept (Anhang A), **N** = neu.

**Seltenheit:** gewöhnlich (häufig, günstig) · selten (etwa halb so häufig, teurer) · episch (selten, deutlich teurer, nicht im Laden der Stufe 1, häufig auf der Bosskarte).

---

## 1 Zustände und Reaktionen (Grundlage für viele Organe)

| Zustand | Wirkung | Typische Quelle |
|---|---|---|
| Gift | Schaden über Zeit, stapelt | Giftdrüse, Sporenwerfer, Phagen III |
| Blutung | Schaden über Zeit, Kontaktschaden stärker | Stachel III, Hakenstachel, Peitsche |
| Nass | Gegner langsamer, macht weniger Schaden | Schleimhülle, Saugnapf |
| Strom | kurze Betäubung, reagiert mit Nass | Zitterorgan, Elektroorgan, Blitzkette |
| Brennt | starker Schaden über Zeit, kurz | Thermodrüse |
| Zerfressen | nimmt mehr Schaden | Säurespritzer |
| Geschwächt | macht weniger Schaden, langsamer | Nervengift |
| Markiert | nimmt mehr Schaden von allem | Leuchtköder |
| Geblendet | verliert dich aus den Augen | Tintenwolke |
| Betäubt | steht still | Zangenarm, Stoßzahn III, Strom |

| Reaktion | Auslöser | Wirkung |
|---|---|---|
| Blutvergiftung (B) | Gift + Blutung | beide ticken stärker |
| Kurzschluss (K) | Strom trifft Nass | Schaden verstärkt, springt auf alle nassen Gegner in der Nähe |
| Dampfexplosion (K) | Brennt + Nass | Flächenschaden, beide Zustände enden |
| Mürbe Haut (K) | Nahkampftreffer auf Zerfressen | Nahkampfschaden stark erhöht |
| Schwachstelle (K) | Nahkampftreffer auf Betäubt | Nahkampfschaden erhöht |

Resonanz neu: Nachbarorgane verstärken sich nur noch, wenn sie dieselbe Gattung **oder** denselben Zustand haben (wie im Konzept). Das macht die Platzierung im Editor zur echten Entscheidung.

---

## 2 Organe (48)

### Nahkampf (9)

Nahkampforgane wirken in **Zeigrichtung** des Glieds (Kegel), außer Sichel und Saugnapf. Am Kopf treffen sie beim Rammen, am Schwanz treffen sie Verfolger.

| Name | Selt. | Verhalten | Besonderheiten / Stufe III | Stats | St. |
|---|---|---|---|---|---|
| Stachel | gew. | Trifft, was vor der Spitze ist | III: Blutung | Schaden mittel, Takt schnell, Kegel mittel | B |
| Sichelklinge | gew. | Kreisende Klinge rundum | stößt Gegner weg · III: größer, Blutung | Schaden niedrig, Fläche rundum, Rückstoß | B |
| Hakenstachel | gew. | Wie Stachel, reißt Wunden | setzt immer Blutung · III: Blutung doppelt stark | Schaden niedrig, Blutung mittel | B |
| Beißkiefer | gew. | Langsamer, kräftiger Biss | heilt einen Teil des Schadens · III: Biss reißt Blutung | Schaden hoch je Biss, Takt langsam, Lebensraub | N |
| Peitschenfaden | gew. | Schlägt im Bogen, unabhängig vom Kontakt | je weiter vom Kopf entfernt, desto stärker · III: Bogen viel breiter | Schaden mittel, Reichweite mittel, Bogen | K |
| Rammsporn | selten | Schaden wächst mit deinem Tempo | im Boost am stärksten · III: Boost-Treffer betäuben | Schaden tempoabhängig, Rückstoß stark | K |
| Saugnapf | selten | Saugt am berührten Gegner | heilt dich, macht nass · III: mehr Heilung | Schaden niedrig dauerhaft, Heilung hoch | K |
| Zangenarm | selten | Packt einen Gegner | Ziel ist betäubt, dann kräftiger Treffer · III: länger gepackt, Schwachstelle gratis | Schaden hoch, Abklingzeit lang | K |
| Stoßzahn | selten | Seltener, sehr harter Stoß, schmaler Kegel | schleudert weit weg · III: betäubt | Schaden sehr hoch, Takt sehr langsam | N |

### Fernkampf (11)

Fernkampf zielt automatisch rundum, neu **mit Vorhalt** (trifft bewegte Ziele) und mit **Zielvorrang** für Gegner, die dich jagen.

| Name | Selt. | Verhalten | Besonderheiten / Stufe III | Stats | St. |
|---|---|---|---|---|---|
| Spuckdrüse | gew. | Einzelschuss auf das nächste Ziel | III: Geschoss durchdringt | Schaden mittel, Takt mittel | B |
| Streudrüse | gew. | Fächer aus Geschossen | stark auf kurze Distanz · III: mehr Geschosse | Schaden niedrig je Geschoss | B |
| Nadelschuss | gew. | Sehr schnelle, dünne Nadeln | durchdringt · III: durchdringt mehr, Blutung | Schaden niedrig, Takt sehr schnell | N |
| Säurespritzer | selten | Kurzer Kegel vor dem Glied | setzt Zerfressen · III: Zerfressen springt über | Schaden mittel, Reichweite kurz | K |
| Sporenwerfer | selten | Legt Minen hinter dir | Minen vergiften · III: größere Explosion | Schaden hoch einmalig, Fläche | K |
| Thermodrüse | selten | Langsame Hitzeblase, platzt | setzt Brennt in kleiner Fläche · III: größere Fläche | Schaden mittel + Brand | K |
| Zielknospe | selten | Langsames, lenkendes Geschoss | verfolgt das Ziel · III: zwei Knospen | Schaden hoch, Tempo niedrig | N |
| Bumerangkeim | selten | Fliegt raus und kommt zurück | trifft auf Hin- und Rückweg, durchdringt · III: zwei Keime | Schaden mittel, Reichweite mittel | N |
| Blitzkette | episch | Blitz springt von Ziel zu Ziel | Strom · III: mehr Sprünge | Schaden mittel je Ziel, viele Ziele | K |
| Phagenschwarm | episch | Viren kreisen um dich | Kontakt mit Viren schadet · III: mehr Viren, vergiften | Schaden niedrig, dauerhaft | K |
| Lichtstrahl | episch | Dauerstrahl auf ein Ziel | Schaden steigt, solange er auf demselben Ziel bleibt · III: höhere Steigerung | Schaden steigend, Reichweite kurz-mittel | N |

### Zustände (7)

| Name | Selt. | Verhalten | Besonderheiten / Stufe III | Stats | St. |
|---|---|---|---|---|---|
| Giftdrüse | gew. | Giftgeschosse | Gift stapelt · III: höhere Stapelgrenze | Treffer schwach, Gift stark | B |
| Schleimhülle | gew. | Aura macht nahe Gegner nass | nasse Gegner langsamer und schwächer · III: Wirkung stärker | Fläche klein, kein Schaden | K |
| Zitterorgan | selten | Blitz auf nahen Gegner | Strom, betäubt kurz · III: springt auf ein zweites Ziel | Schaden mittel, Kontrolle | B |
| Elektroorgan | selten | Entladung im Umkreis | Strom auf alle in der Nähe · III: zweiter Impuls | Schaden mittel, Fläche | K |
| Nervengift | selten | Geschoss, das schwächt | Geschwächt · III: Geschwächte nehmen mehr Schaden | Schaden niedrig, Debuff | N |
| Leuchtköder | selten | Großes Licht um dich | Gegner im Licht sind markiert · III: markierte Jäger schießen nicht | kein Schaden, Verstärkung | K |
| Parasitenkapsel | selten | Vergiftete Gegner platzen beim Tod | Giftwolke steckt Nachbarn an · III: Wolke setzt auch Blutung | Kettenreaktion | K |

### Verteidigung (8)

| Name | Selt. | Verhalten | Besonderheiten / Stufe III | Stats | St. |
|---|---|---|---|---|---|
| Panzerplatte | gew. | Verringert jeden Treffer | III: wirft einen Teil zurück | Rüstung hoch | B |
| Dornenhaut | gew. | Wer dich berührt, nimmt Schaden | Rüstung leicht · III: wirft Blutung zurück | Rüstung niedrig, Rückwurf | B |
| Regenerationszelle | gew. | Heilt laufend | III: doppelt, wenn du kurz nicht getroffen wurdest | Heilung niedrig dauerhaft | B |
| Schutzblase | gew. | Schild, lädt außerhalb des Kampfes | III: platzt mit Druckwelle | Schild mittel | B |
| Zellwasser | gew. | Mehr maximale LP | etwas langsamer · III: heilt am Stufenbeginn | LP hoch, Tempo leicht runter | N |
| Flimmerhaut | selten | Chance, Treffern auszuweichen | gedeckelt · III: nach Ausweichen kurz schneller | Ausweichen mittel | N |
| Adrenalindrüse | selten | Bei wenig LP stärker und schneller | III: höhere Schwelle, kurze Heilung beim Auslösen | Schaden + Tempo bei Not | N |
| Notzyste | episch | Ein tödlicher Treffer wird überlebt | einmal je Stufe, stößt alle weg · III: zweimal je Stufe | zweite Chance | N |

### Bewegung (5)

| Name | Selt. | Verhalten | Besonderheiten / Stufe III | Stats | St. |
|---|---|---|---|---|---|
| Geißel | gew. | Mehr Tempo | III: schneller beschleunigen | Tempo | B |
| Zilienkranz | gew. | Wendiger, schneller anfahren | III: dreht auf der Stelle | Wendigkeit hoch, Tempo leicht | K |
| Gasblase | gew. | Höchsttempo, weniger Rückstoß | III: mehr Tempo | Tempo, Standfestigkeit | K |
| Rückstoßdüse | selten | Ermöglicht Boost | III: Boost billiger | Boost | B |
| Tintenwolke | selten | Boost hinterlässt Tintenwolken | Gegner darin sind geblendet; ohne Düse bei Treffer · III: Tinte vergiftet | Flucht, Kontrolle | K |

### Spezial (8)

| Name | Selt. | Verhalten | Besonderheiten / Stufe III | Stats | St. |
|---|---|---|---|---|---|
| Magnetorgan | gew. | Zieht Nahrung heran | III: zieht Genkapseln vom ganzen Bildschirm | Radius | B |
| Fresslippe | gew. | Größeres Maul, mehr DNA | III: Kills geben extra DNA | DNA, Ansaugradius | B |
| Verdauungsdrüse | gew. | Fressen heilt | III: Fleisch heilt doppelt | Heilung beim Fressen | K |
| Augenfleck | gew. | Weitere Sicht, Pfeile zu Jägern | III: Pfeile zu allen Gegnern | Sicht | K |
| Chloroplasten-Blatt | episch | DNA ohne Fressen | III: doppelt im Flachwasser | DNA pro Zeit | K |
| Eisack | episch | Larven schlüpfen und kämpfen kurz mit | III: häufiger | Verbündete | K |
| Brutbeutel | episch | Eine Gratis-Kopie und ein Kopienplatz mehr | III: noch eine Kopie | Kopien | K |
| Spiegelkern | episch | Kopien wirken voll statt halb | III: Kopien feuern zweimal | Kopien | K |

### Evolutionen (8, Karte im Händler bei erfüllter Bedingung)

| Evolution | Aus (Stufe III) | Bedingung | Wirkung |
|---|---|---|---|
| Todessichel | Sichelklinge | Hakenstachel am Körper | riesiger Radius, jeder Treffer blutet |
| Gewitterzelle | Elektroorgan | Schleimhülle am Körper | Entladung macht erst nass, dann Strom: Kurzschluss garantiert |
| Lanzenkopf | Rammsporn | Rückstoßdüse am Körper | Boost durchbohrt und betäubt alle Getroffenen |
| Blutsauger | Saugnapf | Regenerationszelle am Körper | Überheilung wird zu Schild |
| Geißelkönig | Peitschenfaden | sitzt mindestens 4 Glieder vom Kopf | Schlag rundum, betäubt |
| Brutkammer | Eisack | Brutbeutel am Körper | Larven bleiben dauerhaft (bis 3) |
| Sporenhagel | Spuckdrüse | Mutation Doppelkammer | breiter Fächer durchdringender Geschosse |
| Giftsee | Giftdrüse | Mutation Katalysator | Treffer hinterlassen Giftpfützen |

---

## 3 Mutationen

### Normal (stapelbar, 20)

| Name | Wirkung | St. |
|---|---|---|
| Zähe Haut | mehr LP, heilt sofort | B |
| Flinke Zellen | mehr Tempo | B |
| Gieriges Maul | mehr DNA aus Nahrung | B |
| Kräftige Enzyme | mehr Schaden | B |
| Signalproteine | kürzere Abklingzeit aller Organe | K |
| Ribosomen | Heilung pro Sekunde | K |
| Mitochondrien | Energie lädt schneller, Boost billiger | K |
| Zytoskelett | mehr Rüstung, weniger Rückstoß | K |
| Reizverstärker | mehr Nahkampfschaden | K |
| Langer Hals | mehr Reichweite für Fernkampf | N |
| Doppelkammer | ein Geschoss mehr (höchstens 2×) – selten | N |
| Katalysator | Zustände halten länger | K |
| Wundbrand | Blutung stärker | K |
| Leitfähigkeit | Kurzschluss springt weiter, Strom betäubt länger | K |
| Resonator | Resonanz stärker | K |
| Narbengewebe | nach einem Treffer kurz weniger Schaden | K |
| Jägerinstinkt | Kills geben DNA | K |
| Speicherzellen | Zinsen auf DNA am Stufenende | K |
| Kernteilung | Kopien stärker | K |
| Volltreffer | Chance auf doppelten Schaden | N |

### Einmalig (2)

| Name | Wirkung | St. |
|---|---|---|
| Glykokalyx | blockt regelmäßig einen ganzen Treffer | K |
| Chemotaxis | großer Ansaug- und Magnetradius | N |

### Risiko (rote Karte, ab Stufe 2, 6)

| Name | Gewinn | Preis | St. |
|---|---|---|---|
| Wilde Mutation | viel mehr Schaden | weniger LP | B |
| Blutdurst | Kills heilen | Organ-Heilung halbiert | K |
| Pakt der Masse | sofort eine Größenklasse | Gegner dauerhaft stärker | K |
| Kleinbleiber | Gegner rechnen mit einer Klasse weniger | weniger DNA | K |
| Stachelpakt | großer Teil des Kontaktschadens geht zurück | du nimmst mehr Schaden | K (im Konzept „Dornenhaut“, umbenannt wegen Namensgleichheit) |
| Überfluss | ein Händlerangebot mehr | alle Preise höher | K |

### Schlüssel (ab Stufe 3, höchstens 2 je Run, nicht stapelbar, 4)

| Name | Wirkung | St. |
|---|---|---|
| Symbiont | Resonanz reicht zwei Glieder weit und ist stärker | K |
| Giftmischer | Gift stapelt fast unbegrenzt, jeder Stapel stärker | K |
| Rückkopplung | jede Reaktion verkürzt die Abklingzeit aller Organe | K |
| Brutkasten | jede Stufe beginnt mit einer Gratis-Kopie | K |

---

## 4 Weitere Auswahlsysteme

| System | bisher | neu dazu |
|---|---|---|
| Mäuler | Pflanze, Fleisch, Allesfresser | **Filtrierer** (sehr großer Ansaugradius, Pflanzen gut, Fleisch kaum) · **Aasfresser** (Kills lassen mehr Fleisch fallen, Pflanzen schlecht) · **Räubermaul** (Fleisch heilt, Pflanzen mäßig) |
| Ausrichtungen | Nahkampf, Fernkampf, Zustände, Verteidigung | **Strömer** (Start: Rammsporn + Rückstoßdüse, mehr Bewegungsorgane) · **Symbiont** (Start: Spuckdrüse + Magnetorgan, mehr Spezialorgane) |
| Gliedtypen | Zelle, Panzer, Muskel | **Drüse** (Organ darauf stärker, Zustände länger) · **Nerv** (Organ darauf feuert schneller) |
| Gliedformen | rund, oval, spitz | **Flosse** (wendiger, etwas schneller) |
| Gabelungen (2 von 4 zur Wahl) | Ruhiger Strom, Raubzone | **Algenblüte** (viel mehr Pflanzennahrung) · **Jagdrevier** (mehr Jäger, Fleisch wertvoller) |
| Genom | Respawn, Startvorrat, Zähe Zellen, Fressdrang | **Körperplan** (höhere KP-Grenze) · **Mutagen** (seltene und epische Angebote häufiger) |
| Gegnerarten | Beute, Ebenbürtig, Jäger, Titan (+ Elite, 2 Bosse) | **Stachelkugel** (treibt, Hindernis, ab Stufe 1) · **Virenschwarm** (viele winzige, schnelle, ab Stufe 3) · **Elektroqualle** (Entladung mit Vorwarnring, ab Stufe 4) · **Panzerwurm** (vorn gepanzert, rammt, ab Stufe 5) · **Kolonie** (stationär, spuckt Räuber aus, ab Stufe 5) |

---

## 5 Neue Grundregeln

| Regel | Beschreibung |
|---|---|
| Lebende Welt | Gegner streifen umher, fressen Algen und Fleisch, jagen kleinere Gegner und fliehen vor größeren. Was ein Gegner erlegt, macht ihn etwas größer und lässt Fleisch zurück, das du dir schnappen kannst. |
| Kein Stapeln | Alle Kreaturen schieben sich gegenseitig weg, schwere weniger als leichte. Gegner können nicht mehr übereinander oder in deinem Körper stehen. |
| Wachsen macht stark | Jeder Größenpunkt gibt mehr Schaden, mehr Leben und etwas mehr Tempo. |
| Erbgut-Effizienz | Der Run merkt sich, wie viel DNA in Wachstum und wie viel in andere Upgrades geflossen ist. Wer viel aufrüstet, ohne zu wachsen, bekommt am Ende weniger Erbgut. Der Editor zeigt die Effizienz jederzeit an. |
