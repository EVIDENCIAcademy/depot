import type { CompetencyResult } from "@/lib/consolidation";

/** Carte maîtrise × demande : niveau moyen déclaré (x) et part des demandes de formation (y). */
export function MasteryMap({ results }: { results: CompetencyResult[] }) {
  const pts = results.filter((r) => !r.masked && r.meanLevel !== null && r.demand.value !== null);
  const W = 720, H = 400, L = 56, R = 24, T = 24, B = 48;
  const X = (v: number) => L + (v / 5) * (W - L - R);
  const Y = (v: number) => T + (1 - v) * (H - T - B);
  const color = (lvl: string) => (lvl === "HAUTE" ? "#0B1F3A" : lvl === "INTERMEDIAIRE" ? "#2E5D9F" : lvl === "A_EXAMINER" ? "#87CEEB" : "#CBD5E1");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="Carte maîtrise et demande de formation" fontFamily="Nunito, sans-serif">
      <rect x={X(0)} y={Y(1)} width={X(3) - X(0)} height={Y(0.5) - Y(1)} fill="#E3F4FB" />
      <text x={X(0) + 8} y={Y(1) + 18} fontSize="12" fill="#2E5D9F" fontWeight="700">Maîtrise faible, demande forte : priorité de formation</text>
      {[0, 1, 2, 3, 4, 5].map((v) => <g key={v}><line x1={X(v)} x2={X(v)} y1={Y(0)} y2={Y(1)} stroke="#E2E8F0" /><text x={X(v)} y={H - B + 18} fontSize="12" textAnchor="middle" fill="#475569">{v}</text></g>)}
      {[0, 0.25, 0.5, 0.75, 1].map((v) => <g key={v}><line x1={X(0)} x2={X(5)} y1={Y(v)} y2={Y(v)} stroke={v === 0.5 ? "#94A3B8" : "#E2E8F0"} strokeDasharray={v === 0.5 ? "4 4" : undefined} /><text x={L - 8} y={Y(v) + 4} fontSize="12" textAnchor="end" fill="#475569">{v * 100} %</text></g>)}
      <line x1={X(3)} x2={X(3)} y1={Y(0)} y2={Y(1)} stroke="#94A3B8" strokeDasharray="4 4" />
      <text x={(X(0) + X(5)) / 2} y={H - 8} fontSize="12" textAnchor="middle" fill="#0B1F3A" fontWeight="700">Niveau moyen déclaré (0 à 5)</text>
      <text x={14} y={(Y(0) + Y(1)) / 2} fontSize="12" textAnchor="middle" fill="#0B1F3A" fontWeight="700" transform={`rotate(-90 14 ${(Y(0) + Y(1)) / 2})`}>Demande de formation</text>
      {pts.map((r) => (
        <g key={r.id}>
          <circle cx={X(r.meanLevel!)} cy={Y(r.demand.value!)} r={7} fill={color(r.level)} stroke="white" strokeWidth="2"><title>{`${r.label} : niveau ${r.meanLevel!.toFixed(1)}, demande ${Math.round(r.demand.value! * 100)} %`}</title></circle>
          {(r.level === "HAUTE" || r.level === "INTERMEDIAIRE") && (
            <text x={X(r.meanLevel!) + 10} y={Y(r.demand.value!) + 4} fontSize="11" fontWeight="700" fill="#0B1F3A" stroke="white" strokeWidth="3" paintOrder="stroke">{r.label.length > 30 ? r.label.slice(0, 29) + "…" : r.label}</text>
          )}
        </g>
      ))}
    </svg>
  );
}

export function MasteryLegend() {
  const items: [string, string][] = [["#0B1F3A", "Haute priorité"], ["#2E5D9F", "Intermédiaire"], ["#87CEEB", "À examiner"], ["#CBD5E1", "Veille"]];
  return (
    <div className="flex flex-wrap gap-4 text-xs mt-2 text-slate-600">
      {items.map(([c, l]) => <span key={l} className="flex items-center gap-1"><span className="inline-block w-3 h-3 rounded-full" style={{ background: c }} />{l}</span>)}
      <span>Survolez un point pour voir la compétence. En haut à droite : compétence maîtrisée mais demandée, piste de perfectionnement.</span>
    </div>
  );
}
