"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";

async function openCampaignFor(userCompanyId: string | null, campaignId: string) {
  const c = await db.campaign.findUniqueOrThrow({ where: { id: campaignId } });
  if (c.companyId !== userCompanyId) throw new Error("Accès refusé.");
  if (c.status !== "OUVERTE") throw new Error("La campagne n'est pas ouverte.");
  return c;
}

const SelfPayload = z.object({
  campaignId: z.string(),
  submit: z.boolean(),
  answers: z.array(z.object({
    competencyId: z.string(), level: z.number().int().min(0).max(5).nullable(), essential: z.boolean().nullable(),
    trainingNeed: z.boolean().nullable(), notConcerned: z.boolean(), comment: z.string().max(1000).nullable(),
  })),
  situations: z.array(z.object({ competencyId: z.string(), frequent: z.boolean(), comfortable: z.boolean(), needsSupport: z.boolean() })),
});

export async function saveSelfAssessment(raw: unknown) {
  const u = await requireRole("PARTICIPANT", "MANAGER");
  const p = SelfPayload.parse(raw);
  const c = await openCampaignFor(u.companyId, p.campaignId);
  const allowed = new Set((await db.competency.findMany({ where: { referentialId: c.referentialId }, select: { id: true } })).map((x) => x.id));
  const existing = await db.selfAssessment.findUnique({ where: { campaignId_userId: { campaignId: c.id, userId: u.id } } });
  if (existing?.status === "SOUMIS") return { ok: false, error: "Questionnaire déjà soumis." };
  if (p.submit && p.answers.some((a) => !a.notConcerned && a.level === null)) return { ok: false, error: "Indiquez un niveau pour chaque compétence, ou cochez « non concerné »." };
  const sa = await db.selfAssessment.upsert({
    where: { campaignId_userId: { campaignId: c.id, userId: u.id } },
    create: { campaignId: c.id, userId: u.id }, update: {},
  });
  await db.$transaction([
    ...p.answers.filter((a) => allowed.has(a.competencyId)).map((a) =>
      db.selfAnswer.upsert({
        where: { assessmentId_competencyId: { assessmentId: sa.id, competencyId: a.competencyId } },
        create: { assessmentId: sa.id, ...a, comment: a.comment || null },
        update: { ...a, comment: a.comment || null },
      })),
    ...p.situations.filter((a) => allowed.has(a.competencyId)).map((a) =>
      db.situationAnswer.upsert({
        where: { assessmentId_competencyId: { assessmentId: sa.id, competencyId: a.competencyId } },
        create: { assessmentId: sa.id, ...a }, update: a,
      })),
    db.selfAssessment.update({ where: { id: sa.id }, data: p.submit ? { status: "SOUMIS", submittedAt: new Date() } : { updatedAt: new Date() } }),
  ]);
  revalidatePath("/mes-questionnaires");
  return { ok: true, savedAt: new Date().toISOString(), submitted: p.submit };
}

const SwotPayload = z.object({
  campaignId: z.string(), submit: z.boolean(),
  items: z.array(z.object({
    category: z.enum(["FORCE", "FAIBLESSE", "OPPORTUNITE", "MENACE"]), text: z.string().max(500), evidence: z.string().max(500).nullable(), toVerify: z.boolean(),
  })),
  priorityStrength: z.string().max(500).nullable(), priorityWeakness: z.string().max(500).nullable(),
  priorityExternal: z.string().max(500).nullable(), priorityActions: z.string().max(1500).nullable(),
});

export async function saveSwot(raw: unknown) {
  const u = await requireRole("MANAGER");
  const p = SwotPayload.parse(raw);
  const c = await openCampaignFor(u.companyId, p.campaignId);
  if (!u.serviceId) return { ok: false, error: "Votre compte n'est rattaché à aucun service." };
  const items = p.items.filter((i) => i.text.trim());
  for (const cat of ["FORCE", "FAIBLESSE", "OPPORTUNITE", "MENACE"]) if (items.filter((i) => i.category === cat).length > 3) return { ok: false, error: "Trois éléments au maximum par case." };
  if (p.submit && items.some((i) => !i.evidence?.trim() && !i.toVerify)) return { ok: false, error: "Chaque élément doit citer un fait ou un indicateur, ou être marqué « à vérifier »." };
  const existing = await db.swot.findUnique({ where: { campaignId_serviceId: { campaignId: c.id, serviceId: u.serviceId } } });
  if (existing?.status === "SOUMIS") return { ok: false, error: "SWOT déjà soumis." };
  const swot = await db.swot.upsert({
    where: { campaignId_serviceId: { campaignId: c.id, serviceId: u.serviceId } },
    create: { campaignId: c.id, serviceId: u.serviceId, authorId: u.id }, update: {},
  });
  await db.$transaction([
    db.swotItem.deleteMany({ where: { swotId: swot.id } }),
    db.swotItem.createMany({ data: items.map((i, o) => ({ swotId: swot.id, order: o, category: i.category, text: i.text.trim(), evidence: i.evidence?.trim() || null, toVerify: i.toVerify })) }),
    db.swot.update({
      where: { id: swot.id },
      data: {
        priorityStrength: p.priorityStrength, priorityWeakness: p.priorityWeakness, priorityExternal: p.priorityExternal, priorityActions: p.priorityActions,
        ...(p.submit ? { status: "SOUMIS", submittedAt: new Date() } : {}),
      },
    }),
  ]);
  revalidatePath("/mes-questionnaires");
  return { ok: true, savedAt: new Date().toISOString(), submitted: p.submit };
}

/** Le responsable confirme ou corrige la qualification proposée par le consultant. */
export async function confirmQualification(form: FormData) {
  const u = await requireRole("MANAGER");
  const item = await db.swotItem.findUniqueOrThrow({ where: { id: String(form.get("id")) }, include: { swot: true } });
  if (item.swot.authorId !== u.id) throw new Error("Accès refusé.");
  const decision = String(form.get("decision"));
  if (decision === "confirm") await db.swotItem.update({ where: { id: item.id }, data: { confirmed: true } });
  else {
    const cause = String(form.get("cause")) as "PEDAGOGIQUE" | "ORGANISATIONNELLE" | "MIXTE";
    await db.swotItem.update({ where: { id: item.id }, data: { cause, confirmed: true } });
  }
  revalidatePath(`/swot/${item.swot.campaignId}`);
}

const MatrixPayload = z.object({
  groupId: z.string(), submit: z.boolean(),
  rows: z.array(z.object({
    competencyId: z.string().nullable(), freeLabel: z.string().max(200).nullable(), behavior: z.string().max(500).nullable(),
    level: z.enum(["FAIBLE", "MOYEN", "FORT", "NON_DOCUMENTE"]).nullable(), priority: z.enum(["URGENT", "IMPORTANT", "A_SUIVRE"]).nullable(),
    horizon: z.enum(["COURT", "MOYEN", "LONG"]).nullable(), topRank: z.number().int().min(1).max(3).nullable(),
    response: z.enum(["FORMATION", "ACCOMPAGNEMENT", "ORGANISATION"]).nullable(),
  })),
});

export async function saveMatrix(raw: unknown) {
  const u = await requireRole("PARTICIPANT", "MANAGER");
  const p = MatrixPayload.parse(raw);
  const g = await db.workshopGroup.findUniqueOrThrow({ where: { id: p.groupId }, include: { campaign: true } });
  if (g.reporterId !== u.id) throw new Error("Seul le rapporteur du groupe peut saisir la matrice.");
  if (g.campaign.status !== "OUVERTE") return { ok: false, error: "La campagne n'est pas ouverte." };
  if (g.status === "SOUMIS") return { ok: false, error: "Matrice déjà soumise." };
  const rows = p.rows.filter((r) => r.competencyId || r.freeLabel?.trim());
  const ranks = rows.map((r) => r.topRank).filter(Boolean);
  if (new Set(ranks).size !== ranks.length) return { ok: false, error: "Chaque rang (1, 2, 3) ne peut être attribué qu'une fois." };
  const topComps = rows.filter((r) => r.topRank).map((r) => r.competencyId ?? r.freeLabel);
  if (new Set(topComps).size !== topComps.length) return { ok: false, error: "Les trois priorités doivent porter sur des compétences distinctes." };
  if (p.submit && rows.some((r) => !r.level || !r.priority || !r.horizon)) return { ok: false, error: "Renseignez le niveau, la priorité et l'horizon de chaque ligne." };
  await db.$transaction([
    db.matrixRow.deleteMany({ where: { groupId: g.id } }),
    db.matrixRow.createMany({ data: rows.map((r, o) => ({ ...r, groupId: g.id, order: o, freeLabel: r.freeLabel?.trim() || null, behavior: r.behavior?.trim() || null })) }),
    db.workshopGroup.update({ where: { id: g.id }, data: p.submit ? { status: "SOUMIS", submittedAt: new Date() } : {} }),
  ]);
  revalidatePath("/mes-questionnaires");
  return { ok: true, savedAt: new Date().toISOString(), submitted: p.submit };
}
