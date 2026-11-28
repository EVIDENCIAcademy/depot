import type { Prisma } from "@prisma/client";
import { db } from "./db";
import { consolidate } from "./consolidation";
import { groupsAndCost, pct, PRIORITY_LABEL } from "./calculs";

const CAUSE_LABEL = { PEDAGOGIQUE: "pédagogique", ORGANISATIONNELLE: "organisationnelle", MIXTE: "mixte" } as const;

/**
 * Génère un brouillon de plan à partir de la consolidation.
 * Règle de version : une régénération conserve la version approuvée et crée (ou remplace) un brouillon.
 */
export async function generatePlan(campaignId: string) {
  const { campaign, results } = await consolidate(campaignId);
  const modules = await db.catalogModule.findMany({ where: { companyId: campaign.companyId } });
  const users = await db.user.findMany({ where: { companyId: campaign.companyId } });
  const items: Omit<Prisma.PlanItemCreateManyInput, "planId">[] = [];
  let order = 0;

  for (const r of results.filter((x) => x.level === "HAUTE" || x.level === "INTERMEDIAIRE")) {
    const level = (r.meanLevel ?? 0) >= 3.5 ? "PERFECTIONNEMENT" : "INITIATION";
    const candidates = modules.filter((m) => m.competencyId === r.id);
    const mod = candidates.find((m) => m.level === level) ?? candidates[0] ?? null;
    const capacity = mod?.capacity ?? 12;
    const beneficiaries = r.beneficiaryIds.length;
    const { groups, total } = groupsAndCost(beneficiaries, capacity, mod?.costPerGroup ?? null);
    const positions = [...new Set(users.filter((u) => r.beneficiaryIds.includes(u.id)).map((u) => u.positionName).filter(Boolean))];
    const shortTerm = (r.horizons.COURT ?? 0) >= (r.horizons.MOYEN ?? 0) + (r.horizons.LONG ?? 0) && (r.horizons.COURT ?? 0) > 0;
    const sources: { type: string; detail: string }[] = [];
    if (r.n) sources.push({ type: "Autodiagnostic", detail: `Niveau moyen ${r.meanLevel?.toFixed(1)} pour une cible de ${r.meanTarget?.toFixed(1)} ; écart moyen ${r.meanGap?.toFixed(2)} ; demande ${r.demand.num}/${r.demand.den} (${pct(r.demand)}) sur ${r.n} réponses valides.` });
    if (r.topGroups.length) sources.push({ type: "Matrice", detail: `Citée dans le top 3 par ${r.topGroups.join(", ")} (${r.matrix.num}/${r.matrix.den} fiches).` });
    for (const s of r.swotItems.filter((x) => x.confirmed)) sources.push({ type: "SWOT", detail: `${s.service} : « ${s.text} » (cause ${s.cause ? CAUSE_LABEL[s.cause as keyof typeof CAUSE_LABEL] : "non qualifiée"}).` });
    if (r.arbitration) sources.push({ type: "Arbitrage", detail: `${r.arbitration.author} : ${r.arbitration.reason} (source : ${r.arbitration.source}).` });
    items.push({
      type: "FORMATION", competencyId: r.id, priority: PRIORITY_LABEL[r.level], order: order++,
      title: mod?.title ?? `Module à concevoir : ${r.label}`,
      audience: positions.length ? positions.join(", ") : "À préciser",
      level: level === "PERFECTIONNEMENT" ? "Perfectionnement" : "Initiation",
      objective: mod?.objective ?? `Objectif observable à définir pour « ${r.label} ».`,
      workshop: mod?.workshop ?? null,
      transferCheck: mod?.transferCheck ?? null,
      durationDays: mod?.durationDays ?? null,
      beneficiaries, capacity, groups, costPerGroup: mod?.costPerGroup ?? null, totalCost: total,
      toPrice: total === null, toDesign: !mod,
      period: shortTerm || r.level === "HAUTE" ? "Semestre 1 2027" : "Semestre 2 2027",
      sources,
    });
  }

  // Actions organisationnelles : faiblesses confirmées de cause organisationnelle ou mixte
  const orgItems = await db.swotItem.findMany({
    where: { swot: { campaignId, status: "SOUMIS" }, confirmed: true, cause: { in: ["ORGANISATIONNELLE", "MIXTE"] } },
    include: { swot: { include: { service: true } }, competency: true },
  });
  for (const s of orgItems) {
    const linked = s.cause === "MIXTE" && s.competencyId ? items.find((i) => i.competencyId === s.competencyId) : undefined;
    items.push({
      type: "ORGANISATION", competencyId: s.competencyId, priority: s.cause === "MIXTE" ? "Cause mixte" : "Cause organisationnelle", order: order++,
      title: `Action d'organisation : ${s.text.replace(/\.$/, "")}`,
      audience: s.swot.service.name,
      objective: s.cause === "MIXTE"
        ? `Lever la cause organisationnelle avant la formation${linked ? ` « ${linked.title} »` : ""}.`
        : "Lever la cause organisationnelle ; aucun besoin de formation retenu.",
      owner: s.orgOwner ?? "À désigner", deadline: s.orgDeadline ? s.orgDeadline.toISOString().slice(0, 10) : "À fixer",
      beneficiaries: 0, groups: 0,
      sources: [{ type: "SWOT", detail: `${s.swot.service.name} : « ${s.text} »${s.evidence ? ` (fait : ${s.evidence})` : ""} ; cause ${CAUSE_LABEL[s.cause!]} confirmée par le responsable.` }],
    });
  }

  const last = await db.trainingPlan.findFirst({ where: { campaignId }, orderBy: { version: "desc" } });
  if (last && last.status === "BROUILLON") {
    await db.$transaction([
      db.planItem.deleteMany({ where: { planId: last.id } }),
      db.planItem.createMany({ data: items.map((i) => ({ ...i, planId: last.id, sources: i.sources as Prisma.InputJsonValue })) }),
    ]);
    return last.id;
  }
  const plan = await db.trainingPlan.create({ data: { campaignId, version: (last?.version ?? 0) + 1 } });
  await db.planItem.createMany({ data: items.map((i) => ({ ...i, planId: plan.id, sources: i.sources as Prisma.InputJsonValue })) });
  return plan.id;
}

/** Une modification après approbation conserve l'ancienne version et crée un brouillon. */
export async function draftFromApproved(planId: string) {
  const src = await db.trainingPlan.findUniqueOrThrow({ where: { id: planId }, include: { items: true } });
  const last = await db.trainingPlan.findFirstOrThrow({ where: { campaignId: src.campaignId }, orderBy: { version: "desc" } });
  if (last.status === "BROUILLON") return last.id;
  const plan = await db.trainingPlan.create({ data: { campaignId: src.campaignId, version: last.version + 1 } });
  await db.planItem.createMany({
    data: src.items.map(({ id: _id, planId: _p, ...i }) => ({ ...i, planId: plan.id, sources: i.sources as Prisma.InputJsonValue })),
  });
  return plan.id;
}

export function planTotals(items: { type: string; totalCost: number | null; toPrice: boolean; beneficiaries: number; groups: number }[]) {
  const f = items.filter((i) => i.type === "FORMATION");
  return {
    total: f.reduce((s, i) => s + (i.totalCost ?? 0), 0),
    toPrice: f.filter((i) => i.toPrice).length,
    groups: f.reduce((s, i) => s + i.groups, 0),
    beneficiaries: f.reduce((s, i) => s + i.beneficiaries, 0),
    org: items.filter((i) => i.type === "ORGANISATION").length,
  };
}
