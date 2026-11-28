"use client";
import { useState } from "react";
import { saveSelfAssessment } from "../../actions";
import { useAutosave, SaveBar } from "@/components/useAutosave";

type Comp = { id: string; label: string; axis: string | null; behaviors: string | null; target: number | null };
type Answer = { competencyId: string; level: number | null; essential: boolean | null; trainingNeed: boolean | null; notConcerned: boolean; comment: string | null };
type Sit = { competencyId: string; frequent: boolean; comfortable: boolean; needsSupport: boolean };

function YesNo({ value, onChange, disabled }: { value: boolean | null; onChange: (v: boolean) => void; disabled: boolean }) {
  return (
    <div className="inline-flex rounded-lg border border-slate-300 overflow-hidden text-sm">
      {[true, false].map((v) => (
        <button key={String(v)} type="button" disabled={disabled} onClick={() => onChange(v)}
          className={`px-3 py-1 ${value === v ? "bg-gauloise text-white" : "bg-white text-nuit hover:bg-ciel-50"}`}>{v ? "Oui" : "Non"}</button>
      ))}
    </div>
  );
}

export function SelfForm({ campaignId, comps, situations, scale, initial, initialSit, readOnly }: {
  campaignId: string; comps: Comp[]; situations: { id: string; label: string }[]; scale: string[];
  initial: Answer[]; initialSit: Sit[]; readOnly: boolean;
}) {
  const [answers, setAnswers] = useState<Answer[]>(comps.map((c) => initial.find((a) => a.competencyId === c.id) ?? { competencyId: c.id, level: null, essential: null, trainingNeed: null, notConcerned: false, comment: null }));
  const [sits, setSits] = useState<Sit[]>(situations.map((s) => initialSit.find((a) => a.competencyId === s.id) ?? { competencyId: s.id, frequent: false, comfortable: false, needsSupport: false }));
  const { status, error, submitted, submit, pending } = useAutosave({ answers, sits }, (v, s) => saveSelfAssessment({ campaignId, submit: s, answers: v.answers, situations: v.sits }), !readOnly);
  const ro = readOnly || submitted;
  const upd = (i: number, p: Partial<Answer>) => setAnswers((a) => a.map((x, j) => (j === i ? { ...x, ...p } : x)));
  const done = answers.filter((a) => a.notConcerned || a.level !== null).length;
  let lastAxis: string | null = "__";

  return (
    <div>
      <div className="card mb-4">
        <h2 className="text-lg font-bold">Partie 1 · Auto-évaluation des compétences clés</h2>
        <p className="muted">Indiquez votre niveau de maîtrise, si la compétence est essentielle à votre poste et si vous souhaitez être formé(e). {done}/{answers.length} renseignées.</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 mt-3 text-xs">
          {scale.map((l, i) => <div key={i} className="rounded-lg bg-ciel-50 px-2 py-1"><b>{i}</b> · {l}</div>)}
        </div>
      </div>
      <div className="space-y-3">
        {comps.map((c, i) => {
          const a = answers[i];
          const head = c.axis !== lastAxis ? <h3 className="font-extrabold text-gauloise pt-3">{c.axis ?? "Autres compétences"}</h3> : null;
          lastAxis = c.axis;
          return (
            <div key={c.id}>
              {head}
              <div className={`card ${a.notConcerned ? "opacity-60" : ""}`}>
                <div className="font-bold">{c.label}</div>
                {c.behaviors && <div className="muted">{c.behaviors}</div>}
                <div className="flex flex-wrap gap-1 mt-3" role="radiogroup" aria-label={`Niveau pour ${c.label}`}>
                  {[0, 1, 2, 3, 4, 5].map((n) => (
                    <button key={n} type="button" disabled={ro || a.notConcerned} title={scale[n]} onClick={() => upd(i, { level: n })}
                      className={`w-10 h-10 rounded-lg font-bold border ${a.level === n ? "bg-gauloise text-white border-gauloise" : "bg-white border-slate-300 hover:border-gauloise"}`}>{n}</button>
                  ))}
                  {a.level !== null && <span className="self-center text-sm text-slate-600 ml-2">{scale[a.level]}</span>}
                </div>
                <div className="flex flex-wrap gap-x-6 gap-y-2 mt-3 text-sm items-center">
                  <span>Essentielle pour mon poste ? <YesNo value={a.essential} onChange={(v) => upd(i, { essential: v })} disabled={ro || a.notConcerned} /></span>
                  <span>Besoin de formation ? <YesNo value={a.trainingNeed} onChange={(v) => upd(i, { trainingNeed: v })} disabled={ro || a.notConcerned} /></span>
                  <label className="flex items-center gap-2"><input type="checkbox" checked={a.notConcerned} disabled={ro} onChange={(e) => upd(i, { notConcerned: e.target.checked, level: e.target.checked ? null : a.level })} /> Non concerné</label>
                </div>
                <input className="input mt-3" placeholder="Commentaire facultatif" value={a.comment ?? ""} disabled={ro} onChange={(e) => upd(i, { comment: e.target.value })} />
              </div>
            </div>
          );
        })}
      </div>

      {situations.length > 0 && (
        <div className="card mt-6 overflow-x-auto">
          <h2 className="text-lg font-bold">Partie 2 · Situations managériales sensibles</h2>
          <p className="muted mb-3">Cochez les situations que vous vivez souvent et évaluez votre aisance.</p>
          <table className="table">
            <thead><tr><th>Situation</th><th className="text-center">Je la vis souvent</th><th className="text-center">Je suis à l&apos;aise</th><th className="text-center">J&apos;ai besoin d&apos;outils / formation</th></tr></thead>
            <tbody>
              {situations.map((s, i) => (
                <tr key={s.id}>
                  <td>{s.label}</td>
                  {(["frequent", "comfortable", "needsSupport"] as const).map((k) => (
                    <td key={k} className="text-center"><input type="checkbox" className="w-5 h-5" disabled={ro} checked={sits[i][k]} onChange={(e) => setSits((x) => x.map((y, j) => (j === i ? { ...y, [k]: e.target.checked } : y)))} /></td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {ro ? <p className="card mt-6 text-center font-semibold text-emerald-700">Questionnaire soumis. Merci pour votre participation.</p>
        : <SaveBar status={status} error={error} onSubmit={submit} pending={pending} disabled={false} label="Soumettre mon diagnostic" />}
    </div>
  );
}
