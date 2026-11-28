import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole, assertCompany } from "@/lib/auth";
import { db } from "@/lib/db";
import { participationByTool } from "@/lib/consolidation";
import { PageTitle, Progress, StatusBadge } from "@/components/ui";
import { updateCampaign, setCampaignStatus, addGroup, deleteGroup } from "../../actions";

export default async function CampaignPage({ params }: { params: Promise<{ id: string }> }) {
  const u = await requireRole("RH");
  const { id } = await params;
  const c = await db.campaign.findUnique({ where: { id }, include: { company: true, referential: true, groups: { include: { reporter: true }, orderBy: { name: "asc" } } } });
  if (!c) notFound();
  assertCompany(u, c.companyId);
  const part = await participationByTool(c.id);
  const people = await db.user.findMany({ where: { companyId: c.companyId, role: { in: ["PARTICIPANT", "MANAGER"] } }, include: { service: true, selfAssessments: { where: { campaignId: c.id } } }, orderBy: { name: "asc" } });
  return (
    <>
      <PageTitle title={c.name} back={{ href: "/rh", label: "Tableau de bord" }} subtitle={`Référentiel : ${c.referential.name} (v${c.referential.version})`} />
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <StatusBadge status={c.status} />
        {c.status === "BROUILLON" && <form action={setCampaignStatus}><input type="hidden" name="id" value={c.id} /><input type="hidden" name="status" value="OUVERTE" /><button className="btn-primary">Ouvrir la campagne</button></form>}
        {c.status === "OUVERTE" && <form action={setCampaignStatus}><input type="hidden" name="id" value={c.id} /><input type="hidden" name="status" value="CLOTUREE" /><button className="btn-secondary">Clôturer la campagne</button></form>}
        {c.status === "CLOTUREE" && <form action={setCampaignStatus}><input type="hidden" name="id" value={c.id} /><input type="hidden" name="status" value="OUVERTE" /><button className="btn-secondary">Rouvrir</button></form>}
        <Link href={`/consolidation/${c.id}`} className="btn-secondary">Consolidation</Link>
        <Link href={`/plan/${c.id}`} className="btn-secondary">Plan de formation</Link>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <section className="card">
          <h2 className="text-lg font-bold mb-3">Paramètres</h2>
          <form action={updateCampaign} className="space-y-3">
            <input type="hidden" name="id" value={c.id} />
            <div><label className="label">Nom</label><input name="name" defaultValue={c.name} className="input" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label">Échéance</label><input name="deadline" type="date" defaultValue={c.deadline?.toISOString().slice(0, 10)} className="input" /></div>
              <div><label className="label">Budget (DA HT)</label><input name="budget" defaultValue={c.budget ?? ""} className="input" /></div>
            </div>
            <h3 className="font-bold pt-2">Seuils de priorisation (proposés pour le pilote)</h3>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label">Écart moyen (points)</label><input name="gapThreshold" defaultValue={c.gapThreshold} className="input" /></div>
              <div><label className="label">Demande (%)</label><input name="demandThreshold" defaultValue={c.demandThreshold * 100} className="input" /></div>
              <div><label className="label">Citations top 3 matrice (%)</label><input name="matrixThreshold" defaultValue={c.matrixThreshold * 100} className="input" /></div>
              <div><label className="label">Seuil de confidentialité (répondants)</label><input name="confidentiality" defaultValue={c.company.confidentialityThreshold} className="input" /></div>
            </div>
            <button className="btn-primary">Enregistrer</button>
          </form>
        </section>

        <section className="card space-y-4">
          <h2 className="text-lg font-bold">Participation par outil</h2>
          <Progress label="Autodiagnostics" num={part.self.num} den={part.self.den} />
          <Progress label="SWOT des services" num={part.swot.num} den={part.swot.den} />
          <Progress label="Matrices d'atelier" num={part.matrix.num} den={part.matrix.den} />
          <h3 className="font-bold pt-2">Groupes d&apos;atelier (matrice)</h3>
          <ul className="space-y-1">
            {c.groups.map((g) => (
              <li key={g.id} className="flex items-center gap-2 text-sm">
                <span className="font-semibold">{g.name}</span><span className="muted">rapporteur : {g.reporter?.name ?? "—"}</span><StatusBadge status={g.status} />
                <form action={deleteGroup} className="ml-auto"><input type="hidden" name="id" value={g.id} /><button className="text-slate-400 hover:text-red-700" title="Supprimer">×</button></form>
              </li>
            ))}
          </ul>
          <form action={addGroup} className="flex flex-wrap gap-2">
            <input type="hidden" name="campaignId" value={c.id} />
            <input name="name" placeholder="Groupe E" className="input max-w-[140px]" />
            <select name="reporterId" className="input max-w-[260px]">{people.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
            <button className="btn-secondary">Ajouter</button>
          </form>
        </section>
      </div>

      <section className="card mt-6 overflow-x-auto">
        <h2 className="text-lg font-bold mb-3">Invités ({people.length})</h2>
        <p className="muted mb-3">Démo : les invitations ne sont pas envoyées par e-mail ; chaque invité se connecte avec son compte de démonstration.</p>
        <table className="table">
          <thead><tr><th>Nom</th><th>Service</th><th>Poste</th><th>Autodiagnostic</th></tr></thead>
          <tbody>{people.map((p) => (
            <tr key={p.id}><td>{p.name}</td><td>{p.service?.name ?? "—"}</td><td>{p.positionName ?? "—"}</td><td><StatusBadge status={p.selfAssessments[0]?.status ?? "A_FAIRE"} /></td></tr>
          ))}</tbody>
        </table>
      </section>
    </>
  );
}
