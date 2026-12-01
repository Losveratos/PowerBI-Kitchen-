# Modell-To-dos

Quelle: `Management Report · Beispiel` · Modell: `PBI-IBCS-Testbed.SemanticModel`

## Neu anzulegen

Diese Felder existieren im Modell noch nicht. **Zuerst anlegen**, DAX vom Menschen bestätigen lassen, dann `te validate --errors-only`, erst danach Visuals binden.

| Feld | Art | Tabelle | Beschreibung | Einheit | Ziel | Owner | Quelle | im Layout benutzt |
|---|---|---|---|---|---|---|---|---|
| `_Measures.Deckungsbeitrag` | Measure | _Measures | Umsatz minus variable Kosten; Format #,##0 | – | – | – | – | ja |

## Vorschlag (DAX bestätigen lassen, nicht ungefragt anlegen)

```bash
te add "_Measures/Deckungsbeitrag" -t Measure --model "PBI-IBCS-Testbed.SemanticModel" \
  -p Expression="[Umsatz] - [Kosten]" \
  -p description="Umsatz minus variable Kosten; Format #,##0" \
  -p formatString="#,##0" --if-not-exists --save
te validate -m "PBI-IBCS-Testbed.SemanticModel" --errors-only
```
