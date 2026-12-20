import { useSemanticModelQuery } from '../hooks/use-semantic-model-query';
import { Table } from '../components/Table';

const topKunden = `
EVALUATE
TOPN (
    10,
    SUMMARIZECOLUMNS (
        Kunde[Kunde],
        Region[Region],
        "Umsatz", [Umsatz],
        "Marge", DIVIDE ( [Deckungsbeitrag], [Umsatz] )
    ),
    [Umsatz], DESC
)`;

export default function Kunden() {
  const rows = useSemanticModelQuery('vertrieb', topKunden).data;
  const summe = rows.reduce((a, x) => a + x.Umsatz, 0);
  return <section><p>Summe {summe}</p><Table rows={rows} /></section>;
}
