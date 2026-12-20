#!/usr/bin/env node
'use strict';
/* Baut die Test-App „Vertrieb fremd“ (Rayfin-App ohne dwg) für den Einstieg „Bestehendes Projekt“ mit Fabric App
   (rayfin-import.js). Erfundene Kennzahlen, keine Kundendaten. Das Modell ist das des Altberichts.
   Zwei Seiten (pages/Uebersicht.tsx, pages/Kunden.tsx), drei .dax-Dateien und eine Abfrage im Code, Recharts-Komponenten,
   eine Kennzahl als Ausdruck in der Abfrage und ein Rechnen mit den Werten im Code (für die Hinweise).
   Aufruf: node tests/mockup/fixtures/make-rayfin.js   → tests/mockup/fixtures/rayfin-fremd/ */
const fs = require('fs');
const path = require('path');

const OUT = path.join(__dirname, 'rayfin-fremd');
const SRC = 'packages/frontend/src/';
fs.rmSync(OUT, { recursive: true, force: true });
const w = (rel, data) => { const f = path.join(OUT, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, data); };

w('rayfin/rayfin.yml', `id: vertrieb-fremd
connectors:
  - name: vertrieb
    type: fabric-semanticmodel
    config:
      workspaceId: 00000000-0000-0000-0000-000000000000
      itemId: 00000000-0000-0000-0000-000000000000
`);
w(SRC + 'hooks/use-semantic-model-query.ts', 'export function useSemanticModelQuery(_c: string, _q: string) { return { data: [] as any[] }; }\n');
w(SRC + 'queries/vertrieb/kpis.dax', `// Kennzahlen oben
EVALUATE
ROW ( "Umsatz", [Umsatz], "Umsatz VJ", [Umsatz VJ] )
`);
w(SRC + 'queries/vertrieb/umsatz-monat.dax', `EVALUATE
SUMMARIZECOLUMNS (
    'Datum'[Monat],
    "Umsatz", [Umsatz],
    "Umsatz VJ", [Umsatz VJ]
)
ORDER BY 'Datum'[Monat]
`);
w(SRC + 'queries/vertrieb/umsatz-region.dax', `EVALUATE
SUMMARIZECOLUMNS (
    Region[Region],
    TREATAS ( { 2026 }, 'Datum'[Jahr] ),
    "Umsatz", [Umsatz]
)
`);
w(SRC + 'components/KpiCard.tsx', `export function KpiCard(p: { label: string; value: number }) { return <div className="kpi">{p.label}: {p.value}</div>; }
`);
w(SRC + 'pages/Uebersicht.tsx', `import kpis from '../queries/vertrieb/kpis.dax?raw';
import umsatzMonat from '../queries/vertrieb/umsatz-monat.dax?raw';
import umsatzRegion from '../queries/vertrieb/umsatz-region.dax?raw';
import { BarChart, Bar, XAxis, YAxis } from 'recharts';
import { KpiCard } from '../components/KpiCard';
import { useSemanticModelQuery } from '../hooks/use-semantic-model-query';

export default function Uebersicht() {
  const k = useSemanticModelQuery('vertrieb', kpis).data;
  const m = useSemanticModelQuery('vertrieb', umsatzMonat).data;
  const r = useSemanticModelQuery('vertrieb', umsatzRegion).data;
  return (
    <main>
      <KpiCard label="Umsatz" value={k[0]?.Umsatz} />
      <BarChart data={m}><XAxis dataKey="Monat" /><YAxis /><Bar dataKey="Umsatz" /></BarChart>
      <BarChart data={r} layout="vertical"><XAxis type="number" /><YAxis dataKey="Region" type="category" /><Bar dataKey="Umsatz" /></BarChart>
    </main>
  );
}
`);
w(SRC + 'pages/Kunden.tsx', `import { useSemanticModelQuery } from '../hooks/use-semantic-model-query';
import { Table } from '../components/Table';

const topKunden = \`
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
)\`;

export default function Kunden() {
  const rows = useSemanticModelQuery('vertrieb', topKunden).data;
  const summe = rows.reduce((a, x) => a + x.Umsatz, 0);
  return <section><p>Summe {summe}</p><Table rows={rows} /></section>;
}
`);
w(SRC + 'components/Table.tsx', `export function Table(p: { rows: any[] }) { return <table>{p.rows.length}</table>; }
`);
w(SRC + 'App.tsx', `import Uebersicht from './pages/Uebersicht';
import Kunden from './pages/Kunden';
export default function App() { return <><Uebersicht /><Kunden /></>; }
`);
// Modell des Altberichts daneben (so findet der Einstieg es wie beim PBIP)
const ALT = path.join(__dirname, 'altbericht', 'Vertrieb.SemanticModel');
if (!fs.existsSync(ALT)) require('child_process').execFileSync(process.execPath, [path.join(__dirname, 'make-altbericht.js')]);
fs.cpSync(ALT, path.join(OUT, 'Vertrieb.SemanticModel'), { recursive: true });
console.log('rayfin-fremd: ' + OUT);
