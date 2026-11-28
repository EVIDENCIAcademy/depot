import { notFound } from "next/navigation";
import { requireRole, assertCompany } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageTitle } from "@/components/ui";
import {
  updateReferential, addAxis, deleteAxis, saveCompetency, deleteCompetency, addPosition, deletePosition,
  saveTargets, newVersion, deleteReferential,
} from "../../actions";

export default async function ReferentialEditor({ params }: { params: Promise<{ id: string }> }) {
  const u = await requireRole("RH");
  const { id } = await params;
  const ref = await db.referential.findUnique({
    where: { id },
    include: {
      axes: { orderBy: { order: "asc" } },
      competencies: { orderBy: { order: "asc" }, include: { axis: true } },
      positions: { include: { targets: true }, orderBy: { name: "asc" } },
      _count: { select: { campaigns: true } },
    },
  });
  if (!ref) notFound();
  assertCompany(u, ref.companyId);
  const ro = ref.frozen;
  const scale = ref.scaleLabels as string[];
  const skills = ref.competencies.filter((c) => c.kind === "COMPETENCE");
  const situations = ref.competencies.filter((c) => c.kind === "SITUATION");

  const CompForm = ({ c }: { c?: (typeof ref.competencies)[number] }) => (
    <form action={saveCompetency} className="grid md:grid-cols-12 gap-2 items-start">
      <input type="hidden" name="referentialId" value={ref.id} />
      {c && <input type="hidden" name="id" value={c.id} />}
      <input name="label" defaultValue={c?.label} placeholder="Libellé de la compétence ou de la situation" required className="input md:col-span-4" disabled={ro} />
      <select name="kind" defaultValue={c?.kind ?? "COMPETENCE"} className="input md:col-span-2" disabled={ro}>
        <option value="COMPETENCE">Compétence</option><option value="SITUATION">Situation</option>
      </select>
      <select name="axisId" defaultValue={c?.axisId ?? ""} className="input md:col-span-2" disabled={ro}>
        <option value="">Sans axe</option>
        {ref.axes.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
      </select>
      <input name="behaviors" defaultValue={c?.behaviors ?? ""} placeholder="Comportements attendus" className="input md:col-span-3" disabled={ro} />
      {!ro && <button className="btn-secondary md:col-span-1">{c ? "OK" : "Ajouter"}</button>}
    </form>
  );

  return (
    <>
      <PageTitle title={`${ref.name} · v${ref.version}`} back={{ href: "/rh/referentiels", label: "Référentiels" }}
        subtitle={ro ? "Ce référentiel est figé car une campagne l'utilise : les réponses recueillies restent cohérentes. Créez une nouvelle version pour le faire évoluer." : "Ajoutez vos axes, compétences, situations et postes, puis fixez le niveau cible de chaque poste."} />
      {ro && (
        <form action={newVersion} className="mb-6"><input type="hidden" name="id" value={ref.id} /><button className="btn-primary">Créer la version {ref.version + 1}</button></form>
      )}

      <section className="card mb-6">
        <h2 className="text-lg font-bold mb-3">Nom et échelle de maîtrise</h2>
        <form action={updateReferential} className="space-y-3">
          <input type="hidden" name="id" value={ref.id} />
          <input name="name" defaultValue={ref.name} className="input" disabled={ro} />
          <div className="grid sm:grid-cols-3 md:grid-cols-6 gap-2">
            {scale.map((l, i) => (
              <div key={i}><label className="label">{i}</label><input name={`scale${i}`} defaultValue={l} className="input" disabled={ro} /></div>
            ))}
          </div>
          {!ro && <button className="btn-secondary">Enregistrer</button>}
        </form>
      </section>

      <section className="card mb-6">
        <h2 className="text-lg font-bold mb-3">Axes</h2>
        <div className="flex flex-wrap gap-2 mb-3">
          {ref.axes.map((a) => (
            <form key={a.id} action={deleteAxis} className="badge bg-ciel-100 text-nuit text-sm flex items-center gap-2">
              <input type="hidden" name="id" value={a.id} />{a.name}
              {!ro && <button title="Supprimer l'axe" className="text-slate-500 hover:text-red-700">×</button>}
            </form>
          ))}
        </div>
        {!ro && (
          <form action={addAxis} className="flex gap-2"><input type="hidden" name="referentialId" value={ref.id} /><input name="name" placeholder="Nouvel axe" className="input max-w-sm" /><button className="btn-secondary">Ajouter</button></form>
        )}
      </section>

      <section className="card mb-6">
        <h2 className="text-lg font-bold mb-1">Compétences ({skills.length}) et situations métier ({situations.length})</h2>
        <p className="muted mb-4">Les compétences alimentent la partie 1 de l&apos;autodiagnostic et la matrice ; les situations, la partie 2.</p>
        <div className="space-y-2">
          {[...skills, ...situations].map((c) => (
            <div key={c.id} className="flex gap-2 items-start">
              <div className="flex-1"><CompForm c={c} /></div>
              {!ro && <form action={deleteCompetency}><input type="hidden" name="id" value={c.id} /><button className="btn-danger px-3" title="Supprimer">×</button></form>}
            </div>
          ))}
          {!ro && <div className="pt-3 border-t border-ciel-100"><CompForm /></div>}
        </div>
      </section>

      <section className="card mb-6">
        <h2 className="text-lg font-bold mb-1">Postes et niveaux cibles (0 à 5)</h2>
        <p className="muted mb-3">Laissez une case vide si la compétence ne concerne pas le poste.</p>
        <div className="flex flex-wrap gap-2 mb-4">
          {ref.positions.map((p) => (
            <form key={p.id} action={deletePosition} className="badge bg-gauloise-50 text-nuit text-sm flex items-center gap-2">
              <input type="hidden" name="id" value={p.id} />{p.name}
              {!ro && <button title="Supprimer le poste" className="text-slate-500 hover:text-red-700">×</button>}
            </form>
          ))}
          {!ro && (
            <form action={addPosition} className="flex gap-2"><input type="hidden" name="referentialId" value={ref.id} /><input name="name" placeholder="Nouveau poste" className="input" /><button className="btn-secondary">Ajouter</button></form>
          )}
        </div>
        {ref.positions.length > 0 && skills.length > 0 && (
          <form action={saveTargets} className="overflow-x-auto">
            <input type="hidden" name="referentialId" value={ref.id} />
            <table className="table">
              <thead><tr><th>Compétence</th>{ref.positions.map((p) => <th key={p.id} className="text-center">{p.name}</th>)}</tr></thead>
              <tbody>
                {skills.map((c) => (
                  <tr key={c.id}>
                    <td>{c.label}<div className="text-xs text-slate-400">{c.axis?.name}</div></td>
                    {ref.positions.map((p) => (
                      <td key={p.id} className="text-center">
                        <input name={`t_${p.id}_${c.id}`} type="number" min={0} max={5} defaultValue={p.targets.find((t) => t.competencyId === c.id)?.targetLevel ?? ""} className="input w-16 text-center" disabled={ro} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            {!ro && <button className="btn-primary mt-3">Enregistrer les cibles</button>}
          </form>
        )}
      </section>

      {!ro && ref._count.campaigns === 0 && (
        <form action={deleteReferential}><input type="hidden" name="id" value={ref.id} /><button className="btn-danger">Supprimer ce référentiel</button></form>
      )}
    </>
  );
}
