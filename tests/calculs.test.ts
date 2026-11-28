import { describe, it, expect } from "vitest";
import {
  participation, demand, individualGap, meanGap, selfSignal, matrixCitations, matrixSignal,
  classify, groupsAndCost, budgetGap, isMasked, pct, da,
} from "../src/lib/calculs";

describe("Critères de recette du pilote (diapositive 12)", () => {
  it("10 attendus et 8 soumissions donnent 8/10 de participation", () => {
    const p = participation(10, 8);
    expect(`${p.num}/${p.den}`).toBe("8/10");
    expect(p.value).toBe(0.8);
  });

  it("4 oui, 2 non et 2 manquantes donnent une demande de 4/6, soit 66,7 %", () => {
    const d = demand([true, true, true, true, false, false, null, undefined]);
    expect(`${d.num}/${d.den}`).toBe("4/6");
    expect(pct(d)).toBe("66,7 %");
  });

  it("25 bénéficiaires, 12 places, 100 000 DA HT par groupe : 3 groupes et 300 000 DA HT", () => {
    const r = groupsAndCost(25, 12, 100000);
    expect(r.groups).toBe(3);
    expect(r.total).toBe(300000);
    expect(da(r.total)).toBe("300 000 DA HT");
  });

  it("Écart sur un budget de 250 000 DA HT : 50 000 DA HT de dépassement", () => {
    expect(budgetGap(300000, 250000)).toBe(50000);
  });

  it("Un groupe de 3 est masqué quand le seuil est fixé à 5", () => {
    expect(isMasked(3, 5)).toBe(true);
    expect(isMasked(5, 5)).toBe(false);
  });
});

describe("Règles de priorisation (diapositive 7)", () => {
  it("l'écart individuel ne descend jamais sous zéro", () => {
    expect(individualGap(3, 5)).toBe(0);
    expect(individualGap(4, 2)).toBe(2);
  });

  it("écart moyen calculé sur les réponses valides", () => {
    const g = meanGap([{ target: 4, level: 2 }, { target: 4, level: 5 }, { target: 4, level: null }]);
    expect(g.n).toBe(2);
    expect(g.value).toBe(1);
  });

  it("signal autodiagnostic si écart ≥ 1 ou demande ≥ 50 %", () => {
    expect(selfSignal(1, 0.1)).toBe(true);
    expect(selfSignal(0.5, 0.5)).toBe(true);
    expect(selfSignal(0.5, 0.49)).toBe(false);
  });

  it("une répétition dans la même fiche compte une seule fois", () => {
    const r = matrixCitations([["a", "a", "b"], ["c"], ["d"], ["e"]], "a");
    expect(r.num).toBe(1);
    expect(matrixSignal(r)).toBe(true); // 1/4 = 25 %
  });

  it("classement initial", () => {
    expect(classify({ self: true, matrix: true, swot: true }).level).toBe("HAUTE");
    expect(classify({ self: true, matrix: false, swot: true }).level).toBe("INTERMEDIAIRE");
    expect(classify({ self: false, matrix: false, swot: true }).level).toBe("A_EXAMINER");
    expect(classify({ self: false, matrix: false, swot: false }).level).toBe("VEILLE");
    const prov = classify({ self: true, matrix: null, swot: false });
    expect(prov.level).toBe("A_EXAMINER");
    expect(prov.provisional).toBe(true);
  });
});
