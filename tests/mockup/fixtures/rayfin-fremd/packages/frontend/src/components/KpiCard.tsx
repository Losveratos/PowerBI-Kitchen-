export function KpiCard(p: { label: string; value: number }) { return <div className="kpi">{p.label}: {p.value}</div>; }
