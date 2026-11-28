"use client";
import { useState } from "react";
import { saveSwot } from "../../actions";
import { useAutosave, SaveBar } from "@/components/useAutosave";

type Cat = "FORCE" | "FAIBLESSE" | "OPPORTUNITE" | "MENACE";
type Item = { category: Cat; text: string; evidence: string | null; toVerify: boolean };
const CATS: { key: Cat; title: string; sub: string; examples: string[] }[] = [
  { key: "FORCE", title: "Forces", sub: "Atouts internes à valoriser", examples: ["Relation de proximité et de confiance avec la clientèle locale.", "Rigueur dans le traitement et le suivi des dossiers.", "Entraide et polyvalence favorisant la continuité du service."] },
  { key: "FAIBLESSE", title: "Faiblesses", sub: "Points internes à améliorer", examples: ["Répartition des tâches peu claire lors des périodes d'affluence.", "Relances et suivi des demandes insuffisamment structurés.", "Dépendance à un seul collaborateur pour certaines opérations."] },
  { key: "OPPORTUNITE", title: "Opportunités", sub: "Facteurs externes favorables", examples: ["Implantation de nouvelles entreprises dans la zone.", "Adoption croissante des usages numériques par la clientèle."] },
  { key: "MENACE", title: "Menaces", sub: "Facteurs externes défavorables", examples: ["Installation de concurrents à proximité.", "Tentatives de fraude visant les clients."] },
];

export function SwotForm({ campaignId, initial, readOnly }: { campaignId: string; initial: { items: Item[]; priorityStrength: string | null; priorityWeakness: string | null; priorityExternal: string | null; priorityActions: string | null }; readOnly: boolean }) {
  const [items, setItems] = useState<Item[]>(() => {
    const out: Item[] = [];
    for (const c of CATS) {
      const mine = initial.items.filter((i) => i.category === c.key);
      for (let k = 0; k < 3; k++) out.push(mine[k] ?? { category: c.key, text: "", evidence: null, toVerify: false });
    }
    return out;
  });
  const [prio, setPrio] = useState({ priorityStrength: initial.priorityStrength, priorityWeakness: initial.priorityWeakness, priorityExternal: initial.priorityExternal, priorityActions: initial.priorityActions });
  const { status, error, submitted, submit, pending } = useAutosave({ items, prio }, (v, s) => saveSwot({ campaignId, submit: s, items: v.items, ...v.prio }), !readOnly);
  const ro = readOnly || submitted;
  const upd = (i: number, p: Partial<Item>) => setItems((x) => x.map((y, j) => (j === i ? { ...y, ...p } : y)));

  return (
    <div>
      <div className="grid md:grid-cols-2 gap-4">
        {CATS.map((c, ci) => (
          <div key={c.key} className={`card ${ci < 2 ? "border-t-4 border-t-gauloise" : "border-t-4 border-t-ciel"}`}>
            <h2 className="text-lg font-extrabold">{c.title}</h2>
            <p className="muted mb-3">{c.sub} · trois éléments au maximum, chacun appuyé par un fait ou un indicateur.</p>
            {[0, 1, 2].map((k) => {
              const i = ci * 3 + k;
              const it = items[i];
              return (
                <div key={k} className="mb-3 space-y-1">
                  <input className="input" placeholder={`${k + 1}. ${c.examples[k] ?? ""}`} value={it.text} disabled={ro} onChange={(e) => upd(i, { text: e.target.value })} />
                  {it.text && (
                    <div className="flex gap-2 items-center">
                      <input className="input text-xs" placeholder="Fait ou indicateur" value={it.evidence ?? ""} disabled={ro} onChange={(e) => upd(i, { evidence: e.target.value })} />
                      <label className="text-xs whitespace-nowrap flex items-center gap-1"><input type="checkbox" checked={it.toVerify} disabled={ro} onChange={(e) => upd(i, { toVerify: e.target.checked })} /> à vérifier</label>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <p className="muted mt-3">Repère : interne = fonctionnement de votre service ; externe = marché et environnement. Ne citez aucun client ni collaborateur. Une difficulté ne constitue pas automatiquement un besoin de formation.</p>
      <div className="card mt-4 space-y-3">
        <h2 className="text-lg font-bold">Vos priorités à l&apos;issue du SWOT</h2>
        <div><label className="label">Un atout à mobiliser</label><input className="input" value={prio.priorityStrength ?? ""} disabled={ro} onChange={(e) => setPrio({ ...prio, priorityStrength: e.target.value })} /></div>
        <div><label className="label">Une difficulté à traiter</label><input className="input" value={prio.priorityWeakness ?? ""} disabled={ro} onChange={(e) => setPrio({ ...prio, priorityWeakness: e.target.value })} /></div>
        <div><label className="label">Une opportunité ou une menace à prendre en compte</label><input className="input" value={prio.priorityExternal ?? ""} disabled={ro} onChange={(e) => setPrio({ ...prio, priorityExternal: e.target.value })} /></div>
        <div><label className="label">Quelle action engager, et quel appui ou quelle compétence renforcer ?</label><textarea className="input min-h-[80px]" value={prio.priorityActions ?? ""} disabled={ro} onChange={(e) => setPrio({ ...prio, priorityActions: e.target.value })} /></div>
      </div>
      {!ro && <SaveBar status={status} error={error} onSubmit={submit} pending={pending} disabled={false} label="Soumettre le SWOT" />}
    </div>
  );
}
