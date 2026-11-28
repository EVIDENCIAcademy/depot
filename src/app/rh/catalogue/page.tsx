import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageTitle } from "@/components/ui";
import { da } from "@/lib/calculs";
import { saveModule, deleteModule } from "../actions";

export default async function Catalogue() {
  const u = await requireRole("RH");
  const modules = await db.catalogModule.findMany({ where: { companyId: u.companyId! }, orderBy: { competencyLabel: "asc" } });
  const comps = await db.competency.findMany({ where: { referential: { companyId: u.companyId! }, kind: "COMPETENCE" }, include: { referential: true }, orderBy: { label: "asc" } });
  const Form = ({ m }: { m?: (typeof modules)[number] }) => (
    <form action={saveModule} className="grid md:grid-cols-6 gap-2">
      {m && <input type="hidden" name="id" value={m.id} />}
      <input name="title" defaultValue={m?.title} placeholder="Titre du module" required className="input md:col-span-2" />
      <select name="competencyId" defaultValue={m?.competencyId ?? ""} className="input md:col-span-2">
        <option value="">Compétence…</option>
        {comps.map((c) => <option key={c.id} value={c.id}>{c.label} ({c.referential.name} v{c.referential.version})</option>)}
      </select>
      <select name="level" defaultValue={m?.level ?? "INITIATION"} className="input"><option value="INITIATION">Initiation</option><option value="PERFECTIONNEMENT">Perfectionnement</option></select>
      <input name="durationDays" defaultValue={m?.durationDays ?? 1} placeholder="Jours" className="input" />
      <input name="objective" defaultValue={m?.objective} placeholder="Objectif observable" required className="input md:col-span-3" />
      <input name="workshop" defaultValue={m?.workshop ?? ""} placeholder="Atelier" className="input md:col-span-3" />
      <input name="transferCheck" defaultValue={m?.transferCheck ?? ""} placeholder="Évaluation du transfert (J+30)" className="input md:col-span-3" />
      <input name="capacity" defaultValue={m?.capacity ?? 12} placeholder="Places / groupe" className="input" />
      <input name="costPerGroup" defaultValue={m?.costPerGroup ?? ""} placeholder="Coût / groupe (DA HT)" className="input" />
      <button className="btn-secondary">{m ? "Enregistrer" : "Ajouter"}</button>
    </form>
  );
  return (
    <>
      <PageTitle title="Catalogue de modules" back={{ href: "/rh", label: "Tableau de bord" }} subtitle="Le plan sélectionne un module du catalogue pour chaque besoin, ou crée une fiche « à concevoir ». Un coût vide sera signalé « à chiffrer »." />
      <div className="space-y-4">
        {modules.map((m) => (
          <div key={m.id} className="card">
            <div className="flex flex-wrap gap-2 items-center mb-3">
              <h2 className="font-bold">{m.title}</h2><span className="badge bg-ciel-100 text-gauloise">{m.level === "PERFECTIONNEMENT" ? "Perfectionnement" : "Initiation"}</span>
              <span className="muted">{m.competencyLabel} · {m.capacity} places · {da(m.costPerGroup)} par groupe</span>
              <form action={deleteModule} className="ml-auto"><input type="hidden" name="id" value={m.id} /><button className="text-slate-400 hover:text-red-700 text-sm">Supprimer</button></form>
            </div>
            <Form m={m} />
          </div>
        ))}
        <div className="card"><h2 className="font-bold mb-3">Nouveau module</h2><Form /></div>
      </div>
    </>
  );
}
