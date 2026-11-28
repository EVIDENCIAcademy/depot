"use client";
import { useState } from "react";
import { saveMatrix } from "../../actions";
import { useAutosave, SaveBar } from "@/components/useAutosave";

type Row = {
  competencyId: string | null; freeLabel: string | null; behavior: string | null;
  level: "FAIBLE" | "MOYEN" | "FORT" | "NON_DOCUMENTE" | null; priority: "URGENT" | "IMPORTANT" | "A_SUIVRE" | null;
  horizon: "COURT" | "MOYEN" | "LONG" | null; topRank: number | null; response: "FORMATION" | "ACCOMPAGNEMENT" | "ORGANISATION" | null;
};
const empty = (): Row => ({ competencyId: null, freeLabel: null, behavior: null, level: null, priority: null, horizon: null, topRank: null, response: null });
const PRIO_COLOR = { URGENT: "bg-red-100 border-red-300", IMPORTANT: "bg-orange-100 border-orange-300", A_SUIVRE: "bg-emerald-100 border-emerald-300" };

export function MatrixForm({ groupId, comps, initial, readOnly }: { groupId: string; comps: { id: string; label: string }[]; initial: Row[]; readOnly: boolean }) {
  const [rows, setRows] = useState<Row[]>(initial.length ? initial : [empty(), empty(), empty()]);
  const { status, error, submitted, submit, pending } = useAutosave(rows, (v, s) => saveMatrix({ groupId, submit: s, rows: v }), !readOnly);
  const ro = readOnly || submitted;
  const upd = (i: number, p: Partial<Row>) => setRows((x) => x.map((y, j) => (j === i ? { ...y, ...p } : y)));
  const sel = <T extends string>(v: T | null, opts: [T, string][], on: (v: T | null) => void, cls = "") => (
    <select className={`input ${cls}`} value={v ?? ""} disabled={ro} onChange={(e) => on((e.target.value || null) as T | null)}>
      <option value="">—</option>{opts.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
    </select>
  );
  return (
    <div>
      <div className="card mb-4 text-sm grid md:grid-cols-3 gap-3">
        <div><b>Niveau</b> · Faible = accompagnement fréquent nécessaire ; Moyen = autonomie dans les situations courantes ; Fort = autonomie y compris en situation complexe.</div>
        <div><b>Priorité</b> · <span className="badge bg-red-100">Urgent</span> difficulté récurrente à fort impact · <span className="badge bg-orange-100">Important</span> à renforcer · <span className="badge bg-emerald-100">À suivre</span> à entretenir.</div>
        <div><b>Horizon</b> · Court terme : 0 à 3 mois ; moyen : 3 à 6 mois ; long : 6 à 12 mois.</div>
      </div>
      <div className="space-y-3">
        {rows.map((r, i) => (
          <div key={i} className={`card border-l-4 ${r.priority ? PRIO_COLOR[r.priority] : ""}`}>
            <div className="grid md:grid-cols-12 gap-2">
              <div className="md:col-span-5">
                <label className="label">Compétence visée</label>
                <select className="input" value={r.competencyId ?? (r.freeLabel !== null ? "__libre" : "")} disabled={ro}
                  onChange={(e) => upd(i, e.target.value === "__libre" ? { competencyId: null, freeLabel: r.freeLabel ?? "" } : { competencyId: e.target.value || null, freeLabel: null })}>
                  <option value="">—</option>{comps.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}<option value="__libre">Autre (libellé libre)…</option>
                </select>
                {r.competencyId === null && r.freeLabel !== null && <input className="input mt-2" placeholder="Votre libellé" value={r.freeLabel} disabled={ro} onChange={(e) => upd(i, { freeLabel: e.target.value })} />}
              </div>
              <div className="md:col-span-7"><label className="label">Fait concret / comportement attendu</label><input className="input" value={r.behavior ?? ""} disabled={ro} onChange={(e) => upd(i, { behavior: e.target.value })} /></div>
              <div className="md:col-span-3"><label className="label">Niveau actuel</label>{sel(r.level, [["FAIBLE", "Faible"], ["MOYEN", "Moyen"], ["FORT", "Fort"], ["NON_DOCUMENTE", "Non documenté"]], (v) => upd(i, { level: v }))}</div>
              <div className="md:col-span-3"><label className="label">Priorité</label>{sel(r.priority, [["URGENT", "Urgent"], ["IMPORTANT", "Important"], ["A_SUIVRE", "À suivre"]], (v) => upd(i, { priority: v }))}</div>
              <div className="md:col-span-2"><label className="label">Horizon</label>{sel(r.horizon, [["COURT", "0-3 mois"], ["MOYEN", "3-6 mois"], ["LONG", "6-12 mois"]], (v) => upd(i, { horizon: v }))}</div>
              <div className="md:col-span-2"><label className="label">Top 3</label>{sel(r.topRank ? String(r.topRank) as "1" : null, [["1", "Priorité 1"], ["2", "Priorité 2"], ["3", "Priorité 3"]], (v) => upd(i, { topRank: v ? Number(v) : null, response: v ? r.response : null }))}</div>
              <div className="md:col-span-2"><label className="label">Réponse</label>{r.topRank ? sel(r.response, [["FORMATION", "Formation"], ["ACCOMPAGNEMENT", "Accompagnement terrain"], ["ORGANISATION", "Ajustement organisationnel"]], (v) => upd(i, { response: v })) : <span className="muted">si top 3</span>}</div>
            </div>
            {!ro && <button type="button" className="text-sm text-slate-400 hover:text-red-700 mt-2" onClick={() => setRows((x) => x.filter((_, j) => j !== i))}>Retirer la ligne</button>}
          </div>
        ))}
      </div>
      {!ro && <button type="button" className="btn-secondary mt-3" onClick={() => setRows((x) => [...x, empty()])}>Ajouter une compétence</button>}
      {ro ? <p className="card mt-6 text-center font-semibold text-emerald-700">Matrice soumise.</p> : <SaveBar status={status} error={error} onSubmit={submit} pending={pending} disabled={false} label="Soumettre la matrice du groupe" />}
    </div>
  );
}
