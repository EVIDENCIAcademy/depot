import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole, assertCompany } from "@/lib/auth";
import { db } from "@/lib/db";
import { RoleShell } from "@/components/RoleShell";
import { PageTitle, StatusBadge, Empty } from "@/components/ui";
import { da, budgetGap } from "@/lib/calculs";
import { planTotals } from "@/lib/plan";
import { generate, saveItem, deleteItem, approve, requestRevision, reviseApproved } from "../actions";

type Sources = { type: string; detail: string }[];

export default async function PlanPage({ params, searchParams }: { params: Promise<{ campaignId: string }>; searchParams: Promise<{ v?: string; vue?: string }> }) {
  const u = await requireRole("RH", "CONSULTANT", "DIRECTION");
  const { campaignId } = await params;
  const sp = await searchParams;
  const c = await db.campaign.findUnique({ where: { id: campaignId }, include: { company: true, plans: { orderBy: { version: "desc" } } } });
  if (!c) notFound();
  assertCompany(u, c.companyId);
  const current = sp.v ? c.plans.find((p) => p.version === Number(sp.v)) : c.plans[0];
  const plan = current ? await db.trainingPlan.findUnique({ where: { id: current.id }, include: { items: { orderBy: { order: "asc" }, include: { competency: { include: { axis: true } } } } } }) : null;
  const editable = u.role === "RH" && plan?.status === "BROUILLON";
  const t = plan ? planTotals(plan.items) : null;
  const gap = t ? budgetGap(t.total, c.budget) : null;
  const vue = sp.vue ?? "priorite";
  const formations = plan?.items.filter((i) => i.type === "FORMATION") ?? [];
  const orgs = plan?.items.filter((i) => i.type === "ORGANISATION") ?? [];
  const keyOf = (i: (typeof formations)[number]) => (vue === "axe" ? i.competency?.axis?.name ?? "Sans axe" : vue === "semestre" ? i.period ?? "Période à fixer" : i.priority);
  const groups = [...new Set(formations.map(keyOf))];

  return (
    <RoleShell roles={["RH", "CONSULTANT", "DIRECTION"]}>
      <PageTitle title={`Plan de formation · ${c.name}`} back={{ href: `/consolidation/${c.id}`, label: "Consolidation" }} subtitle={c.company.name} />

      <div className="flex flex-wrap gap-2 items-center mb-6">
        {(u.role === "RH" || u.role === "CONSULTANT") && (
          <form action={generate}><input type="hidden" name="campaignId" value={c.id} /><button className="btn-primary">{c.plans.length ? "Régénérer le brouillon" : "Générer le plan"}</button></form>
        )}
        {c.plans.length > 0 && (
          <div className="flex flex-wrap gap-1 items-center ml-2 text-sm"><span className="muted">Versions :</span>
            {c.plans.map((p) => <Link key={p.id} href={`/plan/${c.id}?v=${p.version}`} className={`badge ${p.id === plan?.id ? "bg-nuit text-white" : "bg-white border border-ciel-100 text-nuit"}`}>v{p.version} · {p.status === "APPROUVE" ? "approuvée" : p.status === "REMPLACE" ? "remplacée" : "brouillon"}</Link>)}
          </div>
        )}
      </div>

      {!plan && <Empty>Aucun plan pour l&apos;instant. La génération regroupe les besoins classés « haute priorité » ou « intermédiaire », sélectionne les modules du catalogue et chiffre les groupes.</Empty>}

      {plan && t && (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="card"><div className="muted">Statut</div><div className="mt-1"><StatusBadge status={plan.status} /></div>{plan.approvedBy && <div className="text-xs mt-1">par {plan.approvedBy}, le {plan.approvedAt?.toLocaleDateString("fr-FR")}</div>}</div>
            <div className="card"><div className="muted">Coût total</div><div className="text-2xl font-extrabold">{da(t.total)}</div>{t.toPrice > 0 && <div className="text-xs text-amber-700 font-semibold">+ {t.toPrice} action(s) à chiffrer</div>}</div>
            <div className="card"><div className="muted">Budget</div><div className="text-2xl font-extrabold">{c.budget ? da(c.budget) : "—"}</div>{gap !== null && <div className={`text-xs font-bold ${gap > 0 ? "text-red-700" : "text-emerald-700"}`}>{gap > 0 ? `Dépassement : ${da(gap)}` : `Marge : ${da(-gap)}`}</div>}</div>
            <div className="card"><div className="muted">Volume</div><div className="text-2xl font-extrabold">{t.groups} groupes</div><div className="text-xs">{formations.length} modules · {t.org} actions d&apos;organisation</div></div>
          </div>

          {plan.revisionNote && <div className="card border-amber-300 bg-amber-50 mb-6"><b>Révision demandée par la direction :</b> {plan.revisionNote}</div>}

          <div className="card mb-6 flex flex-wrap gap-3 items-center">
            {u.role === "DIRECTION" && plan.status === "BROUILLON" && (
              <>
                <form action={approve}><input type="hidden" name="planId" value={plan.id} /><button className="btn-primary">Approuver cette version</button></form>
                <form action={requestRevision} className="flex gap-2 flex-1 min-w-[280px]"><input type="hidden" name="planId" value={plan.id} /><input name="note" placeholder="Motif de la révision" className="input" required /><button className="btn-secondary whitespace-nowrap">Demander une révision</button></form>
              </>
            )}
            {u.role === "RH" && plan.status !== "BROUILLON" && (
              <form action={reviseApproved}><input type="hidden" name="planId" value={plan.id} /><button className="btn-secondary">Modifier (crée une nouvelle version)</button></form>
            )}
            <a href={`/api/plan/${plan.id}/pdf`} className="btn-secondary">Exporter le PDF de direction</a>
            <a href={`/api/plan/${plan.id}/xlsx`} className="btn-secondary">Exporter le classeur Excel</a>
            <div className="ml-auto flex gap-1 text-sm"><span className="muted self-center">Vue :</span>
              {[["priorite", "Priorité"], ["axe", "Axe"], ["semestre", "Semestre"]].map(([k, l]) => <Link key={k} href={`/plan/${c.id}?v=${plan.version}&vue=${k}`} className={`badge ${vue === k ? "bg-gauloise text-white" : "bg-ciel-100 text-nuit"}`}>{l}</Link>)}
            </div>
          </div>

          {groups.map((g) => (
            <section key={g} className="mb-8">
              <h2 className="text-xl font-extrabold mb-3">{g}</h2>
              <div className="space-y-4">
                {formations.filter((i) => keyOf(i) === g).map((i) => (
                  <div key={i.id} className="card">
                    <div className="flex flex-wrap gap-2 items-start">
                      <div className="flex-1 min-w-[260px]">
                        <div className="text-xs font-bold text-gauloise uppercase tracking-wide">{i.competency?.label} · {i.level}</div>
                        <h3 className="text-lg font-bold">{i.title}</h3>
                        <p className="text-sm mt-1"><b>Public :</b> {i.audience} · <b>Objectif :</b> {i.objective}</p>
                        {i.workshop && <p className="text-sm"><b>Atelier :</b> {i.workshop}</p>}
                        {i.transferCheck && <p className="text-sm"><b>Transfert :</b> {i.transferCheck}</p>}
                      </div>
                      <div className="text-right text-sm">
                        <div className="font-extrabold text-lg">{da(i.totalCost)}</div>
                        <div>{i.beneficiaries} bénéficiaires · {i.groups} groupe(s) de {i.capacity}</div>
                        <div>{i.durationDays ? `${String(i.durationDays).replace(".", ",")} j` : ""} · {i.period}</div>
                        {i.toDesign && <span className="badge bg-amber-100 text-amber-800">Fiche à concevoir</span>} {i.toPrice && <span className="badge bg-amber-100 text-amber-800">À chiffrer</span>}
                      </div>
                    </div>
                    <details className="mt-3">
                      <summary className="cursor-pointer text-sm font-semibold text-gauloise">Sources ({(i.sources as Sources).length})</summary>
                      <ul className="mt-2 space-y-1 text-sm">{(i.sources as Sources).map((s, k) => <li key={k}><span className="badge bg-ciel-100 text-gauloise mr-2">{s.type}</span>{s.detail}</li>)}</ul>
                    </details>
                    {editable && (
                      <details className="mt-2">
                        <summary className="cursor-pointer text-sm font-semibold text-gauloise">Ajuster</summary>
                        <form action={saveItem} className="grid md:grid-cols-6 gap-2 mt-2">
                          <input type="hidden" name="id" value={i.id} />
                          <input name="title" defaultValue={i.title} className="input md:col-span-3" />
                          <input name="audience" defaultValue={i.audience} className="input md:col-span-3" />
                          <input name="objective" defaultValue={i.objective ?? ""} className="input md:col-span-6" />
                          <label className="text-xs">Bénéficiaires<input name="beneficiaries" defaultValue={i.beneficiaries} className="input" /></label>
                          <label className="text-xs">Places / groupe<input name="capacity" defaultValue={i.capacity ?? 12} className="input" /></label>
                          <label className="text-xs">Coût / groupe (DA HT)<input name="costPerGroup" defaultValue={i.costPerGroup ?? ""} className="input" /></label>
                          <label className="text-xs">Durée (jours)<input name="durationDays" defaultValue={i.durationDays ?? ""} className="input" /></label>
                          <label className="text-xs">Période<input name="period" defaultValue={i.period ?? ""} className="input" /></label>
                          <label className="text-xs">Niveau<select name="level" defaultValue={i.level ?? "Initiation"} className="input"><option>Initiation</option><option>Perfectionnement</option></select></label>
                          <div className="md:col-span-6 flex gap-2"><button className="btn-primary">Enregistrer</button></div>
                        </form>
                        <form action={deleteItem} className="mt-2"><input type="hidden" name="id" value={i.id} /><button className="text-sm text-red-700">Retirer du plan</button></form>
                      </details>
                    )}
                  </div>
                ))}
              </div>
            </section>
          ))}

          {orgs.length > 0 && (
            <section className="mb-8">
              <h2 className="text-xl font-extrabold mb-1">Actions d&apos;organisation</h2>
              <p className="muted mb-3">Constats dont la cause n&apos;est pas (ou pas seulement) pédagogique : ils reçoivent un porteur et une échéance.</p>
              <div className="space-y-3">
                {orgs.map((i) => (
                  <div key={i.id} className="card border-l-4 border-l-ciel">
                    <div className="flex flex-wrap gap-2"><div className="flex-1"><span className="badge bg-ciel-100 text-gauloise mr-2">{i.priority}</span><b>{i.title}</b><p className="text-sm mt-1">{i.objective}</p></div>
                      <div className="text-sm text-right"><b>Porteur :</b> {i.owner}<br /><b>Échéance :</b> {i.deadline}</div></div>
                    <ul className="mt-2 text-xs text-slate-600">{(i.sources as Sources).map((s, k) => <li key={k}>{s.type} · {s.detail}</li>)}</ul>
                    {editable && (
                      <form action={saveItem} className="grid md:grid-cols-4 gap-2 mt-2">
                        <input type="hidden" name="id" value={i.id} /><input name="title" defaultValue={i.title} className="input md:col-span-2" /><input name="owner" defaultValue={i.owner ?? ""} placeholder="Porteur" className="input" /><input name="deadline" defaultValue={i.deadline ?? ""} placeholder="Échéance" className="input" />
                        <input type="hidden" name="objective" value={i.objective ?? ""} /><button className="btn-secondary md:col-span-1">Enregistrer</button>
                      </form>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </RoleShell>
  );
}
