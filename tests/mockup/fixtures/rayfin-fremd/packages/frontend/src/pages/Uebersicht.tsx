import kpis from '../queries/vertrieb/kpis.dax?raw';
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
