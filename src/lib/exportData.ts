import { db } from "./db";
import { requireRole, assertCompany } from "./auth";
import { consolidate } from "./consolidation";

/** Charge un plan pour export, après contrôle des droits côté serveur. */
export async function loadPlanForExport(planId: string) {
  const u = await requireRole("RH", "CONSULTANT", "DIRECTION");
  const plan = await db.trainingPlan.findUniqueOrThrow({
    where: { id: planId },
    include: { items: { orderBy: { order: "asc" }, include: { competency: { include: { axis: true } } } }, campaign: { include: { company: true } } },
  });
  assertCompany(u, plan.campaign.companyId);
  const cons = await consolidate(plan.campaignId);
  return { plan, cons, user: u };
}
