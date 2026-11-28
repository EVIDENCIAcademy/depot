import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageTitle } from "@/components/ui";
import { createCampaign } from "../../actions";

export default async function NewCampaign() {
  const u = await requireRole("RH");
  const refs = await db.referential.findMany({ where: { companyId: u.companyId! }, orderBy: [{ name: "asc" }, { version: "desc" }] });
  return (
    <>
      <PageTitle title="Nouvelle campagne" back={{ href: "/rh", label: "Tableau de bord" }} subtitle="Le référentiel choisi sera figé à l'ouverture de la campagne." />
      <form action={createCampaign} className="card space-y-4 max-w-xl">
        <div><label className="label">Nom</label><input name="name" required className="input" placeholder="Diagnostic managérial 2027" /></div>
        <div><label className="label">Référentiel</label>
          <select name="referentialId" required className="input">{refs.map((r) => <option key={r.id} value={r.id}>{r.name} (v{r.version})</option>)}</select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className="label">Échéance</label><input name="deadline" type="date" className="input" /></div>
          <div><label className="label">Budget (DA HT)</label><input name="budget" inputMode="numeric" className="input" placeholder="1 500 000" /></div>
        </div>
        <button className="btn-primary">Créer la campagne</button>
      </form>
    </>
  );
}
