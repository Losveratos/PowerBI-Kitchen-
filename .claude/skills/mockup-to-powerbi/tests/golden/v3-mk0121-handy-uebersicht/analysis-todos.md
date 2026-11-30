# Analyse-To-dos

Was der Analyse-Block der Spec (v3) verlangt und `pbir` **nicht** direkt setzen kann. Alles andere steht bereits in den `<Seitenslug>/analysis-commands.sh`.

| Seite | Kachel | Code | Was zu tun ist |
|---|---|---|---|
| Übersicht | Top 5 Abweichungen zum Plan (`mk_kchad6c`) | `SORT_NOT_NATIVE` | Sortierung delta desc: Kachel ist kein natives Visual im Bericht (ChartKitchen/Deneb regeln das selbst). |
| Verlauf | Umsatz-Brücke PY → AC je Region (`mk_fs7yu7h`) | `CK_NO_NATIVE` | Kein natives Ersatzvisual (ein nativer Wasserfall zeigt die AC-Beiträge statt der Brücke Referenz → Δ je Kategorie → AC). Bis ChartKitchen im Bericht ist, steht ein Platzhalter; nativ nur mit einer Δ-Kennzahl ([AC] − [Referenz]) im Modell. |
