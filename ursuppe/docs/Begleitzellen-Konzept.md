# Begleit-Zellen: Nahkampf als Drohnen (Änderung V0.2, 13.12.)

**Entscheidung (Sebastian):** Alle Nahkampforgane werden zu Begleit-Zellen. Sie wirken wie Drohnen, haben etwa **ein Drittel der Reichweite der Projektilwaffen** (Spuckdrüse 380 px, also Leine **130 px** bei Stufe I, +10 je Stufe), und der Spieler muss nicht mehr in den Gegner schwimmen.

## Grundregeln
- **Eine Begleit-Zelle pro Stufe** des Organs (I = 1, II = 2, III = 3). Die Stufe erhöht also die Zahl der Zellen statt des Einzelschadens (Harmonie mit Resonanz und Gruppenbonus: sie wirken weiter je Zelle).
- **Leine:** Eine Zelle greift nur Gegner an, die höchstens Leinenlänge vom Wirtsglied entfernt sind. Danach kehrt sie in ihre Umlaufbahn (22 px um das Glied) zurück.
- **Unverwundbar, aber nie fern:** Zellen nehmen keinen Schaden. Das Risiko liegt woanders: Wer sich weit vom Gegner hält, tut nichts (Leine), wer nah ran muss, wird vom Gegner selbst getroffen.
- **Priorität:** Gegner, die dich jagen, zählen 120 px näher.
- **Tippen-Modus:** Zellen greifen nur während `S.strike` an (wie vorher der Nahkampf).
- **Kopien:** Kopien behalten ihren Kontaktschaden (später: je Kopie eine Zelle).
- **Gegner-KI** bleibt: Fleischfresser und Jäger kommen trotzdem an dich heran, die Zellen halten sie dabei auf Abstand.

## Umgesetzt in V0.2 (Code)
| Organ | Zellen-Verhalten | Schaden je Zelle |
|---|---|---|
| Stachel | rammt, prallt zurück (Takt 0,6 s), III: Blutung 5/s | 24 |
| Hakenstachel | heftet sich bis 1,6 s an, Treffer alle 0,5 s, immer Blutung | 12 + 7 pro Tick |
| Sichelklinge | kreist weit um das Glied (Radius 65 + 10 je Stufe), trifft alles Berührte, Rückstoß, III: Blutung | 15 je 0,4 s |
| Dornenhaut | bleibt passiv (Verteidigung), unverändert | – |

## Geplant (Anpassung der Etappen 9 bis 17)
Alle Werte der Nahkampftabelle in Plan Anhang A2 gelten je Zelle. Die Spalte „Reichweite“ wird durch die Leine ersetzt.
| Organ | Zellenverhalten |
|---|---|
| Beißkiefer | Kieferzelle beißt (Takt 1,0), heilt dich 30 % des Schadens, III: Biss blutet |
| Peitschenfaden | Fadenzelle schwingt an einer Leine hin und her (Bogen), Schaden steigt mit Abstand zum Kopf, Geißelkönig: Schlag rundum |
| Rammsporn | Zelle fliegt voraus, Schaden wächst mit deinem Tempo, im Boost fliegt sie als Lanze voran (Evolution Lanzenkopf: durchbohrt) |
| Saugnapf | Saugzelle heftet sich an, heilt dich 50 % des Schadens, III: 75 % |
| Zangenarm | Zangenzelle packt einen Gegner, betäubt ihn 1,0 s, dann kräftiger Treffer |
| Stoßzahn | Zelle holt weit aus, selten, sehr harter Stoß, großer Rückstoß, III: betäubt |

## Folgen für Mutationen, Evolutionen, Risiko
- **Reizverstärker** (+18 % Nahkampf) wirkt auf alle Zellen. Neu: **Schwarmreiz** (K): +1 Zelle pro Nahkampforgan, aber Zellen −20 % Schaden.
- **Leinenverlängerung** (neue Mutation, selten): Leine +35 %.
- **Mürbe Haut** und **Schwachstelle** (Nahkampf auf Zerfressen/Betäubt) bleiben, wirken je Zellentreffer.
- **Stachelpakt** (Risiko, „Kontaktschaden zurück“) wird zu **Dornenpakt**: bezieht sich nur auf Dornenhaut, da du selten Kontakt hast.
- **Todessichel** (Evolution aus Sichelklinge): Umlaufradius × 1,6, zusätzlich eine Zelle, jeder Treffer blutet. **Brutkammer/Larven** und **Phagen** nutzen dieselbe Drohnenlogik und können sie wiederverwenden.
- **Ausrichtung Nahkampf** wird zu **Schwarm**: Start-Organ Stachel, mehr Begleit-Zellen im Angebot. Name im Menü aktuell noch „Nahkampf“.
- **Editor-Platzierung:** Nahkampfglieder müssen nicht mehr außen/vorn sitzen. Die Zellen fliegen ohnehin los. Ein Glied nahe am Körpermittelpunkt deckt am besten alle Seiten.
- **Balance:** Gesamtschaden bei Stufe III entspricht dem alten Kontaktschaden (3 × 24 pro 0,6 s), bleibt aber sicher. Dafür verfehlt er Gegner jenseits der Leine und es gibt keinen Mehrfachtreffer-Effekt außer Sichel.

## Offene Punkte
Gefühl auf echtem Handy, ob 1/3 der Reichweite genug Druck erzeugt, Leistungsbedarf bei Stufe III (bis 9 Zellen). Die Werte stehen in `main.ts` (`updateDrones`, `droneLeash`).
