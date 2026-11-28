import { db } from "./db";
import {
  classify, demand, matrixCitations, matrixSignal, meanGap, meanLevel, participation, selfSignal,
  isMasked, MATRIX_LEVEL_VALUE, type PriorityLevel, type Ratio, type Thresholds,
} from "./calculs";

export type Filters = { serviceId?: string; position?: string };

export type CompetencyResult = {
  id: string;
  label: string;
  axis: string | null;
  n: number;
  masked: boolean;
  meanLevel: number | null;
  meanTarget: number | null;
  meanGap: number | null;
  demand: Ratio;
  selfSignal: boolean | null;
  matrix: Ratio;
  matrixLevel: number | null;
  matrixSignal: boolean | null;
  topGroups: string[];
  horizons: Record<string, number>;
  swotSignal: boolean | null;
  swotItems: { service: string; text: string; cause: string | null; confirmed: boolean }[];
  signals: number;
  computedLevel: PriorityLevel;
  level: PriorityLevel;
  provisional: boolean;
  arbitration: { forcedLevel: string; reason: string; source: string; author: string } | null;
  beneficiaryIds: string[];
  comments: string[];
};

export async function loadCampaign(campaignId: string) {
  return db.campaign.findUniqueOrThrow({
    where: { id: campaignId },
    include: {
      company: true,
      referential: { include: { competencies: { include: { axis: true }, orderBy: { order: "asc" } }, positions: { include: { targets: true } } } },
    },
  });
}

/** Participation par outil (soumis / attendus). */
export async function participationByTool(campaignId: string) {
  const c = await db.campaign.findUniqueOrThrow({ where: { id: campaignId } });
  const expectedSelf = await db.user.count({ where: { companyId: c.companyId, role: { in: ["PARTICIPANT", "MANAGER"] } } });
  const self = await db.selfAssessment.count({ where: { campaignId, status: "SOUMIS" } });
  const expectedSwot = await db.service.count({ where: { companyId: c.companyId, users: { some: { role: "MANAGER" } } } });
  const swot = await db.swot.count({ where: { campaignId, status: "SOUMIS" } });
  const expectedMatrix = await db.workshopGroup.count({ where: { campaignId } });
  const matrix = await db.workshopGroup.count({ where: { campaignId, status: "SOUMIS" } });
  return {
    self: participation(expectedSelf, self),
    swot: participation(expectedSwot, swot),
    matrix: participation(expectedMatrix, matrix),
  };
}

export async function consolidate(campaignId: string, filters: Filters = {}) {
  const campaign = await loadCampaign(campaignId);
  const t: Thresholds = { gap: campaign.gapThreshold, demand: campaign.demandThreshold, matrix: campaign.matrixThreshold };
  const threshold = campaign.company.confidentialityThreshold;

  const assessments = await db.selfAssessment.findMany({
    where: {
      campaignId, status: "SOUMIS",
      user: { serviceId: filters.serviceId || undefined, positionName: filters.position || undefined },
    },
    include: { answers: true, user: true },
  });
  const groups = await db.workshopGroup.findMany({ where: { campaignId, status: "SOUMIS" }, include: { rows: true } });
  const swotItems = await db.swotItem.findMany({
    where: { swot: { campaignId, status: "SOUMIS", serviceId: filters.serviceId || undefined }, competencyId: { not: null } },
    include: { swot: { include: { service: true } } },
  });
  const swotsSubmitted = await db.swot.count({ where: { campaignId, status: "SOUMIS", serviceId: filters.serviceId || undefined } });
  const arbitrations = await db.arbitration.findMany({ where: { campaignId } });

  const targetOf = (positionName: string | null, competencyId: string): number | null => {
    const p = campaign.referential.positions.find((x) => x.name === positionName);
    return p?.targets.find((x) => x.competencyId === competencyId)?.targetLevel ?? null;
  };
  const topLists = groups.map((g) => g.rows.filter((r) => r.topRank && r.competencyId).map((r) => r.competencyId!));

  const results: CompetencyResult[] = [];
  for (const comp of campaign.referential.competencies.filter((c) => c.kind === "COMPETENCE")) {
    const answers = assessments
      .map((a) => ({ a, ans: a.answers.find((x) => x.competencyId === comp.id) }))
      .filter((x) => x.ans && !x.ans.notConcerned);
    const pairs = answers.map(({ a, ans }) => ({ target: targetOf(a.user.positionName, comp.id), level: ans!.level }));
    const g = meanGap(pairs);
    const lvl = meanLevel(answers.map((x) => x.ans!.level));
    const tg = meanLevel(pairs.map((p) => p.target));
    const d = demand(answers.map((x) => x.ans!.trainingNeed));
    const n = answers.length;
    const masked = isMasked(n, threshold);
    const selfSig = n === 0 ? null : selfSignal(g.value, d.value, t);

    const mx = matrixCitations(topLists, comp.id);
    const mxSig = groups.length === 0 ? null : matrixSignal(mx, t);
    const mxRows = groups.flatMap((gr) => gr.rows.filter((r) => r.competencyId === comp.id).map((r) => ({ gr, r })));
    const mxLevel = meanLevel(mxRows.map(({ r }) => (r.level ? MATRIX_LEVEL_VALUE[r.level] : null)));
    const horizons: Record<string, number> = {};
    for (const { r } of mxRows) if (r.horizon) horizons[r.horizon] = (horizons[r.horizon] ?? 0) + 1;

    const sw = swotItems.filter((s) => s.competencyId === comp.id);
    const swSig = swotsSubmitted === 0 ? null : sw.some((s) => s.confirmed && (s.cause === "PEDAGOGIQUE" || s.cause === "MIXTE"));

    const cls = classify({ self: selfSig, matrix: mxSig, swot: swSig });
    const arb = arbitrations.find((a) => a.competencyId === comp.id) ?? null;

    const beneficiaryIds = answers
      .filter(({ a, ans }) => ans!.trainingNeed === true || (ans!.level !== null && (targetOf(a.user.positionName, comp.id) ?? 0) - ans!.level >= 1))
      .map(({ a }) => a.userId);

    results.push({
      id: comp.id, label: comp.label, axis: comp.axis?.name ?? null, n, masked,
      meanLevel: lvl.value, meanTarget: tg.value, meanGap: g.value, demand: d, selfSignal: selfSig,
      matrix: mx, matrixLevel: mxLevel.value, matrixSignal: mxSig,
      topGroups: groups.filter((gr) => gr.rows.some((r) => r.topRank && r.competencyId === comp.id)).map((gr) => gr.name),
      horizons,
      swotSignal: swSig,
      swotItems: sw.map((s) => ({ service: s.swot.service.name, text: s.text, cause: s.cause, confirmed: s.confirmed })),
      signals: cls.count, computedLevel: cls.level, level: (arb?.forcedLevel as PriorityLevel) ?? cls.level, provisional: cls.provisional,
      arbitration: arb ? { forcedLevel: arb.forcedLevel, reason: arb.reason, source: arb.source, author: arb.author } : null,
      beneficiaryIds,
      comments: answers.map((x) => x.ans!.comment).filter((c): c is string => !!c),
    });
  }
  const order: PriorityLevel[] = ["HAUTE", "INTERMEDIAIRE", "A_EXAMINER", "VEILLE", "NON_CLASSE"];
  results.sort((a, b) => order.indexOf(a.level) - order.indexOf(b.level) || b.signals - a.signals || (b.meanGap ?? 0) - (a.meanGap ?? 0));
  return { campaign, results, threshold, respondents: assessments.length, groups: groups.length, swots: swotsSubmitted };
}
