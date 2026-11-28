/**
 * Règles de calcul déterministes (cahier des charges, diapositives 7, 8 et 12).
 * Aucune dépendance : ce module est testé unitairement.
 */

export type Ratio = { num: number; den: number; value: number | null };

export function ratio(num: number, den: number): Ratio {
  return { num, den, value: den > 0 ? num / den : null };
}

/** Participation : soumissions / attendus. */
export function participation(expected: number, submitted: number): Ratio {
  return ratio(submitted, expected);
}

/** Demande de formation : oui / (oui + non). Les réponses manquantes sont exclues. */
export function demand(answers: Array<boolean | null | undefined>): Ratio {
  const valid = answers.filter((a): a is boolean => a === true || a === false);
  return ratio(valid.filter(Boolean).length, valid.length);
}

/** Écart individuel = max(0, cible − maîtrise). */
export function individualGap(target: number, level: number): number {
  return Math.max(0, target - level);
}

export function meanGap(pairs: Array<{ target: number | null; level: number | null }>): { value: number | null; n: number } {
  const valid = pairs.filter((p) => p.target !== null && p.level !== null) as Array<{ target: number; level: number }>;
  if (valid.length === 0) return { value: null, n: 0 };
  const sum = valid.reduce((s, p) => s + individualGap(p.target, p.level), 0);
  return { value: sum / valid.length, n: valid.length };
}

export function meanLevel(levels: Array<number | null>): { value: number | null; n: number } {
  const v = levels.filter((l): l is number => l !== null && l !== undefined);
  return { value: v.length ? v.reduce((a, b) => a + b, 0) / v.length : null, n: v.length };
}

/** Conversion de la matrice d'atelier vers l'échelle 0-5. */
export const MATRIX_LEVEL_VALUE = { FAIBLE: 1, MOYEN: 3, FORT: 5, NON_DOCUMENTE: null } as const;

export type Thresholds = { gap: number; demand: number; matrix: number };
export const DEFAULT_THRESHOLDS: Thresholds = { gap: 1, demand: 0.5, matrix: 0.25 };

export function selfSignal(gap: number | null, dem: number | null, t: Thresholds = DEFAULT_THRESHOLDS): boolean {
  return (gap !== null && gap >= t.gap) || (dem !== null && dem >= t.demand);
}

/**
 * Citations dans le top 3 : une fiche (groupe) compte une seule fois par compétence.
 * `topLists` = pour chaque fiche soumise, la liste des compétences classées 1 à 3.
 */
export function matrixCitations(topLists: string[][], competencyId: string): Ratio {
  const cited = topLists.filter((l) => new Set(l).has(competencyId)).length;
  return ratio(cited, topLists.length);
}

export function matrixSignal(r: Ratio, t: Thresholds = DEFAULT_THRESHOLDS): boolean {
  return r.value !== null && r.value >= t.matrix;
}

export type PriorityLevel = "HAUTE" | "INTERMEDIAIRE" | "A_EXAMINER" | "VEILLE" | "NON_CLASSE";

export const PRIORITY_LABEL: Record<PriorityLevel, string> = {
  HAUTE: "Haute priorité",
  INTERMEDIAIRE: "Intermédiaire",
  A_EXAMINER: "À examiner",
  VEILLE: "Veille",
  NON_CLASSE: "Non classé",
};

/**
 * Classement initial : 3 signaux = haute, 2 = intermédiaire, 1 = à examiner,
 * 0 avec trois sources renseignées = veille. Une source manquante rend le classement provisoire.
 */
export function classify(signals: { self: boolean | null; matrix: boolean | null; swot: boolean | null }): {
  level: PriorityLevel;
  count: number;
  provisional: boolean;
} {
  const vals = [signals.self, signals.matrix, signals.swot];
  const count = vals.filter((v) => v === true).length;
  const missing = vals.filter((v) => v === null).length;
  const provisional = missing > 0;
  let level: PriorityLevel;
  if (count >= 3) level = "HAUTE";
  else if (count === 2) level = "INTERMEDIAIRE";
  else if (count === 1) level = "A_EXAMINER";
  else level = missing === 0 ? "VEILLE" : "NON_CLASSE";
  return { level, count, provisional };
}

/** Groupes et coût : nb groupes = plafond(bénéficiaires / capacité). */
export function groupsAndCost(beneficiaries: number, capacity: number, costPerGroup: number | null) {
  const groups = beneficiaries > 0 && capacity > 0 ? Math.ceil(beneficiaries / capacity) : 0;
  return { groups, total: costPerGroup === null ? null : groups * costPerGroup };
}

export function budgetGap(total: number, budget: number | null) {
  if (budget === null) return null;
  return total - budget; // > 0 : dépassement
}

/** Confidentialité : un résultat portant sur moins de `threshold` répondants est masqué. */
export function isMasked(n: number, threshold: number): boolean {
  return n > 0 && n < threshold;
}

export function pct(r: Ratio | number | null, digits = 1): string {
  const v = typeof r === "number" || r === null ? r : r.value;
  if (v === null) return "—";
  return `${(v * 100).toFixed(digits).replace(".", ",")} %`;
}

export function da(n: number | null | undefined): string {
  if (n === null || n === undefined) return "à chiffrer";
  return `${n.toLocaleString("fr-FR").replace(/ | /g, " ")} DA HT`;
}
