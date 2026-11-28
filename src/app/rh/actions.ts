"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import ExcelJS from "exceljs";
import { db } from "@/lib/db";
import { requireRole, assertCompany } from "@/lib/auth";
import { MODELE_MANAGER, DEFAULT_SCALE } from "@/lib/modele";
import { createReferentialFromModel, duplicateReferential } from "@/lib/referentiel";

async function rh() {
  const u = await requireRole("RH");
  if (!u.companyId) throw new Error("Compte RH sans entreprise.");
  return u as typeof u & { companyId: string };
}

async function ownedReferential(id: string, allowFrozen = false) {
  const u = await rh();
  const ref = await db.referential.findUniqueOrThrow({ where: { id } });
  assertCompany(u, ref.companyId);
  if (ref.frozen && !allowFrozen) throw new Error("Ce référentiel est figé par une campagne : créez une nouvelle version.");
  return ref;
}

const s = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

// ---------- Référentiels
export async function createFromModel() {
  const u = await rh();
  const ref = await createReferentialFromModel(db, u.companyId, MODELE_MANAGER);
  redirect(`/rh/referentiels/${ref.id}`);
}

export async function createEmpty(form: FormData) {
  const u = await rh();
  const ref = await db.referential.create({ data: { companyId: u.companyId, name: s(form, "name") || "Nouveau référentiel", scaleLabels: DEFAULT_SCALE } });
  redirect(`/rh/referentiels/${ref.id}`);
}

/**
 * Import Excel. Colonnes attendues (ligne 1 = en-têtes) :
 * Axe | Compétence | Type | Définition | Comportements attendus | puis une colonne par poste contenant la cible 0-5.
 */
export async function importExcel(_: unknown, form: FormData) {
  const u = await rh();
  const file = form.get("file") as File | null;
  if (!file || file.size === 0) return { error: "Choisissez un fichier Excel." };
  const wb = new ExcelJS.Workbook();
  try { await wb.xlsx.load(Buffer.from(await file.arrayBuffer()) as unknown as ExcelJS.Buffer); } catch { return { error: "Fichier illisible : utilisez le modèle .xlsx fourni." }; }
  const ws = wb.worksheets[0];
  const header = (ws.getRow(1).values as unknown[]).slice(1).map((v) => String(v ?? "").trim());
  if (header[1]?.toLowerCase() !== "compétence") return { error: "La colonne B doit s'intituler « Compétence » (voir le modèle)." };
  const positionNames = header.slice(5).filter(Boolean);
  const ref = await db.referential.create({ data: { companyId: u.companyId, name: s(form, "name") || file.name.replace(/\.xlsx$/i, ""), scaleLabels: DEFAULT_SCALE } });
  const positions = [];
  for (const p of positionNames) positions.push(await db.position.create({ data: { referentialId: ref.id, name: p } }));
  const axes = new Map<string, string>();
  let order = 0, count = 0;
  for (let r = 2; r <= ws.rowCount; r++) {
    const v = (ws.getRow(r).values as unknown[]).slice(1).map((x) => (x === null || x === undefined ? "" : String(typeof x === "object" && x && "text" in x ? (x as { text: string }).text : x).trim()));
    if (!v[1]) continue;
    let axisId: string | null = null;
    if (v[0]) {
      if (!axes.has(v[0])) axes.set(v[0], (await db.axis.create({ data: { referentialId: ref.id, name: v[0], order: axes.size } })).id);
      axisId = axes.get(v[0])!;
    }
    const kind = v[2]?.toLowerCase().startsWith("sit") ? "SITUATION" : "COMPETENCE";
    const comp = await db.competency.create({ data: { referentialId: ref.id, axisId, kind, label: v[1], definition: v[3] || null, behaviors: v[4] || null, order: order++ } });
    count++;
    if (kind === "COMPETENCE") {
      for (const [i, p] of positions.entries()) {
        const t = parseInt(v[5 + i], 10);
        if (!isNaN(t)) await db.positionTarget.create({ data: { positionId: p.id, competencyId: comp.id, targetLevel: Math.max(0, Math.min(5, t)) } });
      }
    }
  }
  if (count === 0) { await db.referential.delete({ where: { id: ref.id } }); return { error: "Aucune compétence trouvée dans le fichier." }; }
  redirect(`/rh/referentiels/${ref.id}`);
}

export async function newVersion(form: FormData) {
  const ref = await ownedReferential(s(form, "id"), true);
  const n = await duplicateReferential(db, ref.id);
  redirect(`/rh/referentiels/${n.id}`);
}

export async function deleteReferential(form: FormData) {
  const ref = await ownedReferential(s(form, "id"));
  await db.referential.delete({ where: { id: ref.id } });
  redirect("/rh/referentiels");
}

export async function updateReferential(form: FormData) {
  const ref = await ownedReferential(s(form, "id"));
  const scale = [0, 1, 2, 3, 4, 5].map((i) => s(form, `scale${i}`) || DEFAULT_SCALE[i]);
  await db.referential.update({ where: { id: ref.id }, data: { name: s(form, "name") || ref.name, scaleLabels: scale } });
  revalidatePath(`/rh/referentiels/${ref.id}`);
}

export async function addAxis(form: FormData) {
  const ref = await ownedReferential(s(form, "referentialId"));
  const count = await db.axis.count({ where: { referentialId: ref.id } });
  if (s(form, "name")) await db.axis.create({ data: { referentialId: ref.id, name: s(form, "name"), order: count } });
  revalidatePath(`/rh/referentiels/${ref.id}`);
}

export async function deleteAxis(form: FormData) {
  const axis = await db.axis.findUniqueOrThrow({ where: { id: s(form, "id") } });
  await ownedReferential(axis.referentialId);
  await db.axis.delete({ where: { id: axis.id } });
  revalidatePath(`/rh/referentiels/${axis.referentialId}`);
}

export async function saveCompetency(form: FormData) {
  const ref = await ownedReferential(s(form, "referentialId"));
  const data = {
    label: s(form, "label"),
    axisId: s(form, "axisId") || null,
    kind: (s(form, "kind") === "SITUATION" ? "SITUATION" : "COMPETENCE") as "SITUATION" | "COMPETENCE",
    definition: s(form, "definition") || null,
    behaviors: s(form, "behaviors") || null,
  };
  if (!data.label) return;
  const id = s(form, "id");
  if (id) {
    const c = await db.competency.findUniqueOrThrow({ where: { id } });
    if (c.referentialId !== ref.id) throw new Error("Accès refusé.");
    await db.competency.update({ where: { id }, data });
  } else {
    const count = await db.competency.count({ where: { referentialId: ref.id } });
    await db.competency.create({ data: { ...data, referentialId: ref.id, order: count } });
  }
  revalidatePath(`/rh/referentiels/${ref.id}`);
}

export async function deleteCompetency(form: FormData) {
  const c = await db.competency.findUniqueOrThrow({ where: { id: s(form, "id") } });
  await ownedReferential(c.referentialId);
  await db.competency.delete({ where: { id: c.id } });
  revalidatePath(`/rh/referentiels/${c.referentialId}`);
}

export async function addPosition(form: FormData) {
  const ref = await ownedReferential(s(form, "referentialId"));
  if (s(form, "name")) await db.position.create({ data: { referentialId: ref.id, name: s(form, "name") } });
  revalidatePath(`/rh/referentiels/${ref.id}`);
}

export async function deletePosition(form: FormData) {
  const p = await db.position.findUniqueOrThrow({ where: { id: s(form, "id") } });
  await ownedReferential(p.referentialId);
  await db.position.delete({ where: { id: p.id } });
  revalidatePath(`/rh/referentiels/${p.referentialId}`);
}

export async function saveTargets(form: FormData) {
  const ref = await ownedReferential(s(form, "referentialId"));
  const positions = await db.position.findMany({ where: { referentialId: ref.id } });
  const comps = await db.competency.findMany({ where: { referentialId: ref.id, kind: "COMPETENCE" } });
  for (const p of positions) for (const c of comps) {
    const raw = s(form, `t_${p.id}_${c.id}`);
    if (raw === "") { await db.positionTarget.deleteMany({ where: { positionId: p.id, competencyId: c.id } }); continue; }
    const v = Math.max(0, Math.min(5, parseInt(raw, 10) || 0));
    await db.positionTarget.upsert({ where: { positionId_competencyId: { positionId: p.id, competencyId: c.id } }, create: { positionId: p.id, competencyId: c.id, targetLevel: v }, update: { targetLevel: v } });
  }
  revalidatePath(`/rh/referentiels/${ref.id}`);
}

// ---------- Campagnes
export async function createCampaign(form: FormData) {
  const u = await rh();
  const ref = await db.referential.findUniqueOrThrow({ where: { id: s(form, "referentialId") } });
  assertCompany(u, ref.companyId);
  const c = await db.campaign.create({
    data: {
      companyId: u.companyId, referentialId: ref.id, name: s(form, "name") || "Nouvelle campagne",
      deadline: s(form, "deadline") ? new Date(s(form, "deadline")) : null,
      budget: s(form, "budget") ? parseInt(s(form, "budget").replace(/\s/g, ""), 10) : null,
    },
  });
  redirect(`/rh/campagnes/${c.id}`);
}

async function ownedCampaign(id: string) {
  const u = await rh();
  const c = await db.campaign.findUniqueOrThrow({ where: { id } });
  assertCompany(u, c.companyId);
  return c;
}

export async function updateCampaign(form: FormData) {
  const c = await ownedCampaign(s(form, "id"));
  const pctv = (k: string, d: number) => (s(form, k) ? Number(s(form, k).replace(",", ".")) / 100 : d);
  await db.campaign.update({
    where: { id: c.id },
    data: {
      name: s(form, "name") || c.name,
      deadline: s(form, "deadline") ? new Date(s(form, "deadline")) : null,
      budget: s(form, "budget") ? parseInt(s(form, "budget").replace(/\s/g, ""), 10) : null,
      gapThreshold: s(form, "gapThreshold") ? Number(s(form, "gapThreshold").replace(",", ".")) : c.gapThreshold,
      demandThreshold: pctv("demandThreshold", c.demandThreshold),
      matrixThreshold: pctv("matrixThreshold", c.matrixThreshold),
    },
  });
  const threshold = parseInt(s(form, "confidentiality"), 10);
  if (!isNaN(threshold)) await db.company.update({ where: { id: c.companyId }, data: { confidentialityThreshold: Math.max(1, threshold) } });
  revalidatePath(`/rh/campagnes/${c.id}`);
}

export async function setCampaignStatus(form: FormData) {
  const c = await ownedCampaign(s(form, "id"));
  const status = s(form, "status") as "OUVERTE" | "CLOTUREE";
  await db.campaign.update({ where: { id: c.id }, data: { status } });
  if (status === "OUVERTE") await db.referential.update({ where: { id: c.referentialId }, data: { frozen: true } });
  revalidatePath(`/rh/campagnes/${c.id}`);
}

export async function addGroup(form: FormData) {
  const c = await ownedCampaign(s(form, "campaignId"));
  await db.workshopGroup.create({ data: { campaignId: c.id, name: s(form, "name") || "Groupe", reporterId: s(form, "reporterId") || null } });
  revalidatePath(`/rh/campagnes/${c.id}`);
}

export async function deleteGroup(form: FormData) {
  const g = await db.workshopGroup.findUniqueOrThrow({ where: { id: s(form, "id") } });
  await ownedCampaign(g.campaignId);
  await db.workshopGroup.delete({ where: { id: g.id } });
  revalidatePath(`/rh/campagnes/${g.campaignId}`);
}

// ---------- Catalogue
export async function saveModule(form: FormData) {
  const u = await rh();
  const compId = s(form, "competencyId") || null;
  const comp = compId ? await db.competency.findUnique({ where: { id: compId } }) : null;
  const num = (k: string) => (s(form, k) ? Number(s(form, k).replace(/\s/g, "").replace(",", ".")) : null);
  const data = {
    companyId: u.companyId, competencyId: comp?.id ?? null, competencyLabel: comp?.label ?? s(form, "competencyLabel"),
    title: s(form, "title"), level: s(form, "level") || "INITIATION", objective: s(form, "objective"),
    workshop: s(form, "workshop") || null, transferCheck: s(form, "transferCheck") || null,
    durationDays: num("durationDays") ?? 1, capacity: num("capacity") ?? 12, costPerGroup: num("costPerGroup"),
  };
  if (!data.title) return;
  const id = s(form, "id");
  if (id) {
    const m = await db.catalogModule.findUniqueOrThrow({ where: { id } });
    assertCompany(u, m.companyId);
    await db.catalogModule.update({ where: { id }, data });
  } else await db.catalogModule.create({ data });
  revalidatePath("/rh/catalogue");
}

export async function deleteModule(form: FormData) {
  const u = await rh();
  const m = await db.catalogModule.findUniqueOrThrow({ where: { id: s(form, "id") } });
  assertCompany(u, m.companyId);
  await db.catalogModule.delete({ where: { id: m.id } });
  revalidatePath("/rh/catalogue");
}
