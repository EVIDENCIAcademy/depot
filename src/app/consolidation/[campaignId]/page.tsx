import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole, assertCompany } from "@/lib/auth";
import { db } from "@/lib/db";
import { consolidate } from "@/lib/consolidation";
import { RoleShell } from "@/components/RoleShell";
import { MasteryMap, MasteryLegend } from "@/components/MasteryMap";
import { PageTitle, PriorityBadge, Signal } from "@/components/ui";
import { pct, PRIORITY_LABEL } from "@/lib/calculs";
import { arbitrate } from "../actions";

export default async function Consolidation({ params, searchParams }: { params: Promise<{ campaignId: string }>; searchParams: Promise<{ service?: string; poste?: string }> }) {
  const u = await requireRole("RH", "CONSULTANT", "DIRECTION");
  const { campaignId } = await params;
  const sp = await searchParams;
  const camp = await db.campaign.findUnique({ where: { id: campaignId } });
  if (!camp) notFound();
  assertCompany(u, camp.companyId);
  const { campaign, results, threshold, respondents, groups, swots } = await consolidate(campaignId, { serviceId: sp.service, position: sp.poste });
  const services = await db.service.findMany({ where: { companyId: camp.companyId }, orderBy: { name: "asc" } });
  const isConsultant = u.role === "CONSULTANT";
  const unmapped = await db.matrixRow.count({ where: { group: { campaignId }, competencyId: null, freeLabel: { not: null } } });
  const unqualified = await db.swotItem.count({ where: { swot: { campaignId, status: "SOUMIS" }, category: { in: ["FAIBLESSE", "MENACE"] }, cause: null } });
  const unconfirmed = await db.swotItem.count({ where: { swot: { campaignId }, cause: { not: null }, confirmed: false } });
  const filtered = !!(sp.service || sp.poste);

  return (
    <RoleShell roles={["RH", "CONSULTANT", "DIRECTION"]}>
      <PageTitle title={`Consolidation · ${campaign.name}`} back={{ href: u.role === "RH" ? "/rh" : u.role === "CONSULTANT" ? "/consultant" : "/direction", label: "Retour" }}
        subtitle={`${campaign.company.name}. Chaque indicateur affiche sa base de calcul. Seuils : écart ≥ ${campaign.gapThreshold} pt ou demande ≥ ${pct(campaign.demandThreshold, 0)} ; matrice ≥ ${pct(campaign.matrixThreshold, 0)} des fiches ; SWOT : un service confirmant un enjeu pédagogique ou mixte.`} />

      <div className="grid sm:grid-cols-3 gap-4 mb-6">
        <div className="card"><div className="text-3xl font-extrabold">{respondents}</div><div className="muted">autodiagnostics soumis{filtered ? " (filtre)" : ""}</div></div>
        <div className="card"><div className="text-3xl font-extrabold">{groups}</div><div className="muted">matrices d&apos;atelier soumises</div></div>
        <div className="card"><div className="text-3xl font-extrabold">{swots}</div><div className="muted">SWOT de services soumis</div></div>
      </div>

      {isConsultant && (
        <div className="card mb-6 flex flex-wrap gap-3 items-center">
          <b>Travail du consultant :</b>
          <Link href={`/consolidation/${campaignId}/swot`} className="btn-secondary">Qualifier les SWOT ({unqualified} à qualifier, {unconfirmed} en attente de confirmation)</Link>
          <Link href={`/consolidation/${campaignId}/libelles`} className="btn-secondary">Rapprocher les libellés libres ({unmapped})</Link>
        </div>
      )}

      <form className="card mb-6 flex flex-wrap gap-3 items-end">
        <div><label className="label">Service</label><select name="service" defaultValue={sp.service ?? ""} className="input"><option value="">Tous</option>{services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
        <div><label className="label">Poste</label><select name="poste" defaultValue={sp.poste ?? ""} className="input"><option value="">Tous</option>{campaign.referential.positions.map((p) => <option key={p.id} value={p.name}>{p.name}</option>)}</select></div>
        <button className="btn-secondary">Filtrer</button>
        <p className="muted basis-full">Confidentialité : tout résultat portant sur moins de {threshold} répondants est masqué, à l&apos;écran comme dans les exports.</p>
      </form>

      <section className="card mb-6">
        <h2 className="text-lg font-bold mb-2">Carte maîtrise × demande</h2>
        <MasteryMap results={results} />
        <MasteryLegend />
      </section>

      <section className="card overflow-x-auto mb-6">
        <h2 className="text-lg font-bold mb-3">Classement des compétences</h2>
        <table className="table">
          <thead><tr>
            <th>Compétence</th><th>Autodiagnostic<br /><span className="font-normal text-xs">niveau / cible · écart · demande</span></th><th className="text-center">Signal</th>
            <th>Matrice<br /><span className="font-normal text-xs">fiches top 3</span></th><th className="text-center">Signal</th><th>SWOT</th><th className="text-center">Signal</th><th>Classement</th>
          </tr></thead>
          <tbody>
            {results.map((r) => (
              <tr key={r.id}>
                <td><div className="font-semibold">{r.label}</div><div className="text-xs text-slate-400">{r.axis}</div></td>
                <td className="whitespace-nowrap">
                  {r.masked ? <span className="text-slate-400 italic">Masqué ({r.n} &lt; {threshold} répondants)</span> : r.n === 0 ? "—" : (
                    <>
                      <div>{r.meanLevel?.toFixed(1)} / {r.meanTarget?.toFixed(1) ?? "—"} · écart <b>{r.meanGap?.toFixed(2)}</b></div>
                      <div className="text-xs text-slate-500">demande {r.demand.num}/{r.demand.den} ({pct(r.demand)}) · {r.n} réponses</div>
                    </>
                  )}
                </td>
                <td className="text-center">{r.masked ? "—" : <Signal on={r.selfSignal} />}</td>
                <td>{r.matrix.den ? <>{r.matrix.num}/{r.matrix.den} ({pct(r.matrix, 0)})<div className="text-xs text-slate-500">{r.topGroups.join(", ")}</div></> : "—"}</td>
                <td className="text-center"><Signal on={r.matrixSignal} /></td>
                <td className="text-xs max-w-[220px]">{r.swotItems.map((s, i) => <div key={i} className={s.confirmed ? "" : "text-slate-400"}>{s.service.replace("Agence ", "")} · {s.cause?.toLowerCase() ?? "?"}{s.confirmed ? "" : " (non confirmé)"}</div>)}</td>
                <td className="text-center"><Signal on={r.swotSignal} /></td>
                <td>
                  <PriorityBadge level={r.level} provisional={r.provisional} />
                  <div className="text-xs text-slate-500 mt-1">{r.signals} {r.signals > 1 ? "signaux" : "signal"}</div>
                  {r.arbitration && <div className="text-xs mt-1 text-gauloise">Arbitré (calcul : {PRIORITY_LABEL[r.computedLevel]}) : {r.arbitration.reason}</div>}
                  {isConsultant && !filtered && (
                    <details className="mt-1 text-xs">
                      <summary className="cursor-pointer text-gauloise">Arbitrer</summary>
                      <form action={arbitrate} className="space-y-1 mt-1 w-56">
                        <input type="hidden" name="campaignId" value={campaignId} /><input type="hidden" name="competencyId" value={r.id} />
                        <select name="forcedLevel" defaultValue={r.arbitration?.forcedLevel ?? "HAUTE"} className="input text-xs">{(["HAUTE", "INTERMEDIAIRE", "A_EXAMINER", "VEILLE"] as const).map((l) => <option key={l} value={l}>{PRIORITY_LABEL[l]}</option>)}</select>
                        <input name="source" required placeholder="Source (ex. SWOT Oran, menace)" defaultValue={r.arbitration?.source} className="input text-xs" />
                        <input name="reason" required placeholder="Motif" defaultValue={r.arbitration?.reason} className="input text-xs" />
                        <button className="btn-primary text-xs py-1">Enregistrer</button>
                      </form>
                      {r.arbitration && <form action={arbitrate} className="mt-1"><input type="hidden" name="campaignId" value={campaignId} /><input type="hidden" name="competencyId" value={r.id} /><input type="hidden" name="remove" value="1" /><button className="text-red-700">Annuler l&apos;arbitrage</button></form>}
                    </details>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {isConsultant && (
        <section className="card">
          <h2 className="text-lg font-bold mb-2">Verbatims (réservés aux analystes habilités)</h2>
          {results.filter((r) => r.comments.length && !r.masked).map((r) => (
            <div key={r.id} className="mb-2"><b>{r.label}</b>{r.comments.map((c, i) => <p key={i} className="text-sm text-slate-600">« {c} »</p>)}</div>
          ))}
        </section>
      )}
      <div className="mt-6"><Link href={`/plan/${campaignId}`} className="btn-primary">Passer au plan de formation</Link></div>
    </RoleShell>
  );
}
