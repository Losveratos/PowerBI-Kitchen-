# Peer-Review v3 · Talkshow-Story und Explorer

Geprüft per Playwright (Desktop 1280, Mobil 390, Dark Mode), Code-Lektüre und Nachrechnung auf `talkshows/talkshow-data.js`. Story: keine Konsolenfehler, keine externen Requests, kein Querüberlauf. Explorer: sauber im Normalbetrieb, Abstürze nur bei kaputten Hash-Werten (siehe M2). Renderzeit 73 ms, Paarzählung 14 ms.

## Gutachten

### 1 · Leserin am Handy · Note 3+
- Explorer in Sans liest sich ruhig, Paarliste ist am Handy das beste neue Element (Zeilen 70 px hoch, gut tippbar).
- Punktepanel: Punkte sind 2,5 px groß. Ein Tipp zeigt keinen Hinweis, sondern setzt sofort die Suche auf eine zufällig getroffene Person (Test: „Lars Klingbeil“). Der Text verspricht „Tippen zeigt Gast und Folge“.
- Matrix: 7 von 13 Themen liegen rechts außerhalb (526 px in 324 px), kein Hinweis aufs Wischen.
- Story Akt 2 mobil: Werte überdecken Parteinamen („FDP 3,8 %“, „AfD 4,2 %“, „BSW 2,8 %“), Legende rechts abgeschnitten, Grafiktitel liegt ohne Hintergrund über dem Kartentext.

### 2 · Datenjournalist · Note 2−
- Faktenfehler in der neuen Geschichte: „weil die Sendung viermal pro Woche läuft“. Lanz läuft dienstags bis donnerstags, also dreimal.
- „Sicherheitsexperten fast nur in Ukraine-Folgen“ stimmt nicht: Masala 54 %, Major 67 %, Neitzel 59 %, Mölling 68 %. Für Theveßen und USA (83 %) passt es.
- Paar-Filter funktioniert und ist teilbar (`#fmt=tv_bund&q=Norbert Röttgen&w=Ralf Stegner`, 9 Folgen, Liste und Leitsatz konsistent). Dubletten Pleitgen und Neumann sind bereinigt.
- Deep-Link `#fmt=tv_bund&sb=elec&sc=party` lädt korrekt (7.178 Punkte, 2 Fächer). Hash-Wechsel im offenen Tab wird aber ignoriert (kein `hashchange`).

### 3 · Politikwissenschaftlerin · Note 3
- Spezialisten-Matrix ist inhaltlich plausibel, aber teils zirkulär: Themen stammen aus Sendetexten, die bei Lanz aus Gästezeilen bestehen. Melnyk „95 % Ukraine“ ist halb Definition.
- Der Schnitt gilt für den ganzen Zeitraum. Ukraine-Fachleute kamen 2022, als fast jede Folge Ukraine war. Das ist Konjunktur, nicht nur Spezialisierung.
- Netz zeigt vor allem die Kerngruppe der Dauergäste. „Oft gemeinsam eingeladen“ unterstellt Absicht der Redaktionen, die Daten zeigen nur Gleichzeitigkeit.
- Gut: Story Akt 2 nennt jetzt SPD und Union, Farbe folgt dem Text.

### 4 · Talkshow-Redakteur · Note 3−
- „Am Tisch“ ist für maischberger falsch: Kommentatoren und Gesprächsgäste sitzen in getrennten Teilen. Amann und Spahn (7) saßen dort nie an einem Tisch. Bei Lanz sind Korrespondenten oft zugeschaltet (Quadbeck und Theveßen, 7).
- Jahresrückblicke verzerren: „Das Jahr 2025“ bei Lanz hat 15 Gäste, das sind 105 Paare aus einer Folge.
- Podcasts zählen bei „Alle“ mit (Kühnert und Amann: 1 von 8 im Will-Podcast).
- Punktepanel nach Sendung zeigt ehrlich, wie stark Lanz und maischberger den Schnitt prägen. Das hilft uns.

### 5 · Pressesprecher · Note 3
- Paarliste ohne Erwartungswert lädt zu „Kungelrunde“-Schlagzeilen ein. Das wird zitiert werden.
- Fach „andere/ohne Partei“: Klick setzt nur Rolle = Politik, die Auswahl enthält dann alle Parteien.
- Fach „Hauptthema“: Klick filtert auf „Thema kommt vor“. Danach erscheinen 11 Fächer statt einem (Ukraine: 1.251 Punkte, plus 413 in anderen Fächern). Wirkt wie ein Zählfehler.
- Ruhige Story ist fairer: keine Parteifarbe ohne Anlass.

### 6 · Statistikerin · Note 3−
- Paare sind Rohzählungen. Bei 12.492 Paaren (1.149 mit n ≥ 2) entstehen hohe Werte allein durch Häufigkeit. Nachgerechnet (Erwartung je Sendung aus n_a · n_b / Folgen): Röttgen und Stegner 9 gegen 2,1 erwartet (Faktor 4,3, echt), Quadbeck und Theveßen 7 gegen 4,7 (Faktor 1,5, kaum über Zufall). Die Liste trennt beides nicht.
- Spezialisten-Score `ex·n/(n+6)` ist ad hoc, aber robust: alle Top 25 liegen bei z > 5 gegen den Schnitt. 8 der 25 haben n ≤ 12, 100-%-Werte bei n = 8 brauchen einen Hinweis.
- Folgen ohne Thema (251 von 1.583) stehen im Nenner und drücken Anteile von Lanz-Gästen.
- Mit Personen- oder Themenfilter degeneriert die Matrix: Schnitt = die Person selbst, oder die Themenspalte zeigt überall 100.
- `q` matcht als Teilstring: „Robin Alexander“ trifft auch „Robin Alexander Michel“.

### 7 · Dataviz-Expertin · Note 2−
- Story: Grau plus Fokusfarbe trägt, Amber-Heatmap ist klar. Akt 1: sechs Grautöne der kleinen Rollen sind in der Legende nicht unterscheidbar, dort Legende kürzen („übrige Rollen“).
- Punktepanel: Breite wächst mit Wurzel n, Höhe ebenfalls. Flächenvergleich ist schwer, Zahlen unter den Fächern retten es.
- Dark Mode Explorer: Journalismus `#3E5C76` auf `#16202B` nur 2,35:1. Matrix: weiße Zahl auf `--sel` dunkel 2,5:1, hell an der Schwelle (63 %) 2,6:1. „kein Politik-Gast“ 1,35:1 ist als Hintergrund in Ordnung.
- Hell: „Sonstiges“ 1,6:1, „Bürger/Betroffene“ 2,0:1 auf Weiß.
- Story nutzt `--sans:"Segoe UI"` statt Geist, das widerspricht dem Design-System und dem Explorer.
- Tastatur: Matrixfelder und Canvas-Punkte sind nicht fokussierbar, das Netz hat `role="img"` mit Knöpfen darin.

## Muss vor Veröffentlichung

1. **Faktenfehler Tour** (`talkshow-explorer.html` Z. 327 und 332): „viermal“ durch „dreimal“ ersetzen. „fast nur in Ukraine-Folgen“ ändern in „überwiegend“ oder Zahl aus den Daten ziehen.
2. **Absturz bei ungültigem Hash**: `#show=zz`, `#per=1999`, `#fmt=xx`, `#cmp=foo:bar` werfen TypeError, Seite bleibt ganz oder teils leer. In `readHash()` jeden Wert gegen `SH`, `PER`, `FMT`, `CMP` prüfen, sonst Standard. Dazu `addEventListener("hashchange", …)` mit `readHash(); render()`.
3. **Paare einordnen** (`pairsOf`, `renderPairs`): Erwartungswert je Paar mitrechnen und anzeigen („9 gemeinsam, erwartet 2“), Sortierung nach Überschuss anbieten oder Paare mit Faktor < 2 grau setzen. Fußnote: Rohzählung, häufige Gäste treffen sich zwangsläufig.
4. **„Am Tisch“ entschärfen**: Titel „Wer ist oft in derselben Folge?“, Leitsatz „waren in 9 Folgen gemeinsam zu Gast“. Hinweis auf getrennte Sendungsteile (maischberger) und Schalten (Lanz). Folgen mit mehr als 8 Gästen aus der Paarzählung nehmen.
5. **Tippen im Punktepanel** (Canvas-Handler nach `renderSieve`): auf Touch erster Tipp zeigt Tooltip, zweiter Tipp oder Knopf im Tooltip setzt die Suche. Trefferradius am Handy vergrößern (nächster Punkt im Umkreis von 12 px).
6. **Fächer-Klick konsistent**: „Hauptthema“ entweder nur das erste Thema filtern oder Fach in „Thema (erstes)“ umbenennen und nach Klick auf Fächer „Sendung“ wechseln. „andere/ohne Partei“ nicht klickbar machen (`set: null`). Paar-Knopf bei `w` ohne `q` zeigt „ und Ralf Stegner“, Text anpassen.
7. **Kontrast**: Rollenfarben im Dark Mode über CSS-Variablen aufhellen (Journalismus etwa `#6F93B3`). Matrix: Textfarbe per Helligkeit wählen (`lightCol` existiert), im Dark Mode dunkle Schrift auf `--sel`.
8. **Story mobil Akt 2**: Wertlabels rechts vom Punkt oder in eigene Spalte, Legende umbrechen, Grafiktitel mit deckendem Hintergrund.

## Kann später

1. Matrix mobil: Wischhinweis (Verlauf rechts) oder Top-6-Themen plus „mehr“. Bei aktivem Personen- oder Themenfilter Schnitt aus der Auswahl ohne diesen Filter rechnen.
2. Matrix-Fußnote: Formel der Dämpfung, Hinweis auf Zirkularität der Themenregel und auf Folgen ohne Thema. Spalte n ab n < 12 markieren.
3. Story auf Geist umstellen (`--sans`, Zeile 22, plus `assets/fonts/geist/geist.css`).
4. Tastatur und Screenreader: Matrixfelder als `button`, Netz ohne `role="img"`, Textalternative für das Punktepanel (Tabelle der Fächer).
5. Paar-Filter exakt per Personenindex statt Teilstring. Canvas bei Themenwechsel hell/dunkel neu zeichnen.
6. Akt 1 der Story: kleine Rollen in der Legende zusammenfassen. „Kitchen“-Knopf mobil beim Scrollen ausblenden.
