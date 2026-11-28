import type { Prisma, PrismaClient } from "@prisma/client";
import { DEFAULT_SCALE, type ModelAxis } from "./modele";

type Tx = PrismaClient | Prisma.TransactionClient;

/** Crée un référentiel complet (axes, compétences, situations, postes et cibles) à partir d'un modèle. */
export async function createReferentialFromModel(
  db: Tx,
  companyId: string,
  model: { name: string; axes: ModelAxis[]; situations: string[]; positions: string[] },
) {
  const ref = await db.referential.create({ data: { companyId, name: model.name, scaleLabels: DEFAULT_SCALE } });
  const positions = [];
  for (const p of model.positions) positions.push(await db.position.create({ data: { referentialId: ref.id, name: p } }));
  let order = 0;
  for (const [ai, axis] of model.axes.entries()) {
    const a = await db.axis.create({ data: { referentialId: ref.id, name: axis.name, order: ai } });
    for (const c of axis.competencies) {
      const comp = await db.competency.create({
        data: { referentialId: ref.id, axisId: a.id, label: c.label, definition: c.definition, behaviors: c.behaviors, order: order++ },
      });
      for (const p of positions) await db.positionTarget.create({ data: { positionId: p.id, competencyId: comp.id, targetLevel: c.target } });
    }
  }
  for (const s of model.situations) {
    await db.competency.create({ data: { referentialId: ref.id, kind: "SITUATION", label: s, order: order++ } });
  }
  return ref;
}

/**
 * Duplique un référentiel figé pour en créer une nouvelle version modifiable.
 * Les réponses déjà recueillies restent attachées à l'ancienne version.
 */
export async function duplicateReferential(db: Tx, referentialId: string) {
  const src = await db.referential.findUniqueOrThrow({
    where: { id: referentialId },
    include: { axes: true, competencies: true, positions: { include: { targets: true } } },
  });
  const ref = await db.referential.create({
    data: { companyId: src.companyId, name: src.name, version: src.version + 1, scaleLabels: src.scaleLabels as Prisma.InputJsonValue, parentId: src.id },
  });
  const axisMap = new Map<string, string>();
  for (const a of src.axes) axisMap.set(a.id, (await db.axis.create({ data: { referentialId: ref.id, name: a.name, order: a.order } })).id);
  const compMap = new Map<string, string>();
  for (const c of src.competencies) {
    const n = await db.competency.create({
      data: {
        referentialId: ref.id, axisId: c.axisId ? axisMap.get(c.axisId) : null, kind: c.kind,
        label: c.label, definition: c.definition, behaviors: c.behaviors, order: c.order,
      },
    });
    compMap.set(c.id, n.id);
  }
  for (const p of src.positions) {
    const np = await db.position.create({ data: { referentialId: ref.id, name: p.name } });
    for (const t of p.targets) {
      const cid = compMap.get(t.competencyId);
      if (cid) await db.positionTarget.create({ data: { positionId: np.id, competencyId: cid, targetLevel: t.targetLevel } });
    }
  }
  return ref;
}
