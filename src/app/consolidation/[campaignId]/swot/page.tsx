import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { RoleShell } from "@/components/RoleShell";
import { PageTitle } from "@/components/ui";
import { qualifySwotItem } from "../../actions";

const CAT: Record<string, string> = { FORCE: "Force", FAIBLESSE: "Faiblesse", OPPORTUNITE: "Opportunité", MENACE: "Menace" };

export default async function QualifySwot({ params }: { params: Promise<{ campaignId: string }> }) {
  await requireRole("CONSULTANT");
  const { campaignId } = await params;
  const c = await db.campaign.findUniqueOrThrow({ where: { id: campaignId }, include: { referential: { include: { competencies: { where: { kind: "COMPETENCE" }, orderBy: { order: "asc" } } } } } });
  const swots = await db.swot.findMany({ where: { campaignId, status: "SOUMIS" }, include: { service: true, items: { orderBy: [{ category: "asc" }, { order: "asc" }] } }, orderBy: { service: { name: "asc" } } });
  return (
    <RoleShell roles={["CONSULTANT"]}>
      <PageTitle title="Qualifier les constats SWOT" back={{ href: `/consolidation/${campaignId}`, label: "Consolidation" }}
        subtitle="Reliez chaque constat à une compétence et à une cause. Pédagogique : il alimente le plan. Organisationnelle : il reçoit un porteur et une échéance. Mixte : les deux. Le responsable du service confirme ensuite." />
      {swots.map((s) => (
        <section key={s.id} className="card mb-4">
          <h2 className="text-lg font-bold mb-3">{s.service.name}</h2>
          <div className="space-y-3">
            {s.items.map((i) => (
              <form key={i.id} action={qualifySwotItem} className="rounded-lg border border-ciel-100 p-3 grid md:grid-cols-12 gap-2 items-end">
                <input type="hidden" name="id" value={i.id} />
                <div className="md:col-span-12 text-sm"><span className="badge bg-ciel-100 text-gauloise mr-2">{CAT[i.category]}</span><b>{i.text}</b>{i.evidence && <span className="text-slate-500"> · {i.evidence}</span>}{i.toVerify && <span className="badge bg-amber-100 ml-2">à vérifier</span>}
                  {i.cause && <span className={`ml-2 text-xs font-bold ${i.confirmed ? "text-emerald-700" : "text-amber-700"}`}>{i.confirmed ? "Confirmé par le responsable" : "En attente de confirmation"}</span>}</div>
                <div className="md:col-span-4"><label className="label text-xs">Compétence liée</label><select name="competencyId" defaultValue={i.competencyId ?? ""} className="input"><option value="">Aucune</option>{c.referential.competencies.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}</select></div>
                <div className="md:col-span-2"><label className="label text-xs">Cause</label><select name="cause" defaultValue={i.cause ?? ""} className="input"><option value="">—</option><option value="PEDAGOGIQUE">Pédagogique</option><option value="ORGANISATIONNELLE">Organisationnelle</option><option value="MIXTE">Mixte</option></select></div>
                <div className="md:col-span-3"><label className="label text-xs">Porteur (si organisationnel)</label><input name="orgOwner" defaultValue={i.orgOwner ?? ""} className="input" /></div>
                <div className="md:col-span-2"><label className="label text-xs">Échéance</label><input type="date" name="orgDeadline" defaultValue={i.orgDeadline?.toISOString().slice(0, 10)} className="input" /></div>
                <div className="md:col-span-1"><button className="btn-secondary w-full">OK</button></div>
              </form>
            ))}
          </div>
        </section>
      ))}
    </RoleShell>
  );
}
