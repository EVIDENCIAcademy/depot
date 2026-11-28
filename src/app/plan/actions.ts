"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireRole, assertCompany } from "@/lib/auth";
import { generatePlan, draftFromApproved } from "@/lib/plan";
import { groupsAndCost } from "@/lib/calculs";

const s = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const num = (f: FormData, k: string) => (s(f, k) === "" ? null : Number(s(f, k).replace(/\s/g, "").replace(",", ".")));

async function campaignFor(campaignId: string, ...roles: ("RH" | "CONSULTANT" | "DIRECTION")[]) {
  const u = await requireRole(...roles);
  const c = await db.campaign.findUniqueOrThrow({ where: { id: campaignId } });
  assertCompany(u, c.companyId);
  return { u, c };
}

export async function generate(form: FormData) {
  const { c } = await campaignFor(s(form, "campaignId"), "RH", "CONSULTANT");
  const id = await generatePlan(c.id);
  const p = await db.trainingPlan.findUniqueOrThrow({ where: { id } });
  redirect(`/plan/${c.id}?v=${p.version}`);
}

async function draftItem(id: string) {
  const item = await db.planItem.findUniqueOrThrow({ where: { id }, include: { plan: true } });
  await campaignFor(item.plan.campaignId, "RH");
  if (item.plan.status !== "BROUILLON") throw new Error("Seul un brouillon est modifiable.");
  return item;
}

export async function saveItem(form: FormData) {
  const item = await draftItem(s(form, "id"));
  if (item.type === "FORMATION") {
    const beneficiaries = num(form, "beneficiaries") ?? item.beneficiaries;
    const capacity = num(form, "capacity") ?? item.capacity ?? 12;
    const costPerGroup = num(form, "costPerGroup");
    const { groups, total } = groupsAndCost(beneficiaries, capacity, costPerGroup);
    await db.planItem.update({
      where: { id: item.id },
      data: {
        title: s(form, "title") || item.title, audience: s(form, "audience") || item.audience, objective: s(form, "objective") || null,
        period: s(form, "period") || null, level: s(form, "level") || item.level, durationDays: num(form, "durationDays"),
        beneficiaries, capacity, costPerGroup, groups, totalCost: total, toPrice: total === null,
      },
    });
  } else {
    await db.planItem.update({ where: { id: item.id }, data: { title: s(form, "title") || item.title, owner: s(form, "owner") || null, deadline: s(form, "deadline") || null, objective: s(form, "objective") || null } });
  }
  revalidatePath(`/plan/${item.plan.campaignId}`);
}

export async function deleteItem(form: FormData) {
  const item = await draftItem(s(form, "id"));
  await db.planItem.delete({ where: { id: item.id } });
  revalidatePath(`/plan/${item.plan.campaignId}`);
}

export async function approve(form: FormData) {
  const plan = await db.trainingPlan.findUniqueOrThrow({ where: { id: s(form, "planId") } });
  const { u } = await campaignFor(plan.campaignId, "DIRECTION");
  if (plan.status !== "BROUILLON") throw new Error("Ce plan n'est pas un brouillon.");
  await db.$transaction([
    db.trainingPlan.updateMany({ where: { campaignId: plan.campaignId, status: "APPROUVE" }, data: { status: "REMPLACE" } }),
    db.trainingPlan.update({ where: { id: plan.id }, data: { status: "APPROUVE", approvedAt: new Date(), approvedBy: u.name, revisionNote: null } }),
  ]);
  revalidatePath(`/plan/${plan.campaignId}`);
}

export async function requestRevision(form: FormData) {
  const plan = await db.trainingPlan.findUniqueOrThrow({ where: { id: s(form, "planId") } });
  await campaignFor(plan.campaignId, "DIRECTION");
  await db.trainingPlan.update({ where: { id: plan.id }, data: { revisionNote: s(form, "note") || "Révision demandée." } });
  revalidatePath(`/plan/${plan.campaignId}`);
}

export async function reviseApproved(form: FormData) {
  const plan = await db.trainingPlan.findUniqueOrThrow({ where: { id: s(form, "planId") } });
  await campaignFor(plan.campaignId, "RH");
  const id = await draftFromApproved(plan.id);
  const p = await db.trainingPlan.findUniqueOrThrow({ where: { id } });
  redirect(`/plan/${plan.campaignId}?v=${p.version}`);
}
