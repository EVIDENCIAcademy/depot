"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";

const s = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

export async function qualifySwotItem(form: FormData) {
  await requireRole("CONSULTANT");
  const item = await db.swotItem.findUniqueOrThrow({ where: { id: s(form, "id") }, include: { swot: true } });
  const cause = s(form, "cause") as "PEDAGOGIQUE" | "ORGANISATIONNELLE" | "MIXTE" | "";
  await db.swotItem.update({
    where: { id: item.id },
    data: {
      competencyId: s(form, "competencyId") || null,
      cause: cause || null,
      orgOwner: s(form, "orgOwner") || null,
      orgDeadline: s(form, "orgDeadline") ? new Date(s(form, "orgDeadline")) : null,
      // Toute nouvelle qualification doit être confirmée par le responsable du service
      confirmed: item.cause === (cause || null) && item.competencyId === (s(form, "competencyId") || null) ? item.confirmed : false,
    },
  });
  revalidatePath(`/consolidation/${item.swot.campaignId}`, "layout");
}

export async function mapFreeLabel(form: FormData) {
  await requireRole("CONSULTANT");
  const row = await db.matrixRow.findUniqueOrThrow({ where: { id: s(form, "id") }, include: { group: true } });
  await db.matrixRow.update({ where: { id: row.id }, data: { competencyId: s(form, "competencyId") || null } });
  revalidatePath(`/consolidation/${row.group.campaignId}`, "layout");
}

export async function arbitrate(form: FormData) {
  const u = await requireRole("CONSULTANT");
  const campaignId = s(form, "campaignId"), competencyId = s(form, "competencyId");
  if (s(form, "remove")) {
    await db.arbitration.deleteMany({ where: { campaignId, competencyId } });
  } else {
    if (!s(form, "reason") || !s(form, "source")) throw new Error("Documentez la source et le motif de l'arbitrage.");
    const data = { forcedLevel: s(form, "forcedLevel"), source: s(form, "source"), reason: s(form, "reason"), author: u.name };
    await db.arbitration.upsert({ where: { campaignId_competencyId: { campaignId, competencyId } }, create: { campaignId, competencyId, ...data }, update: data });
  }
  revalidatePath(`/consolidation/${campaignId}`);
}
