// Logique de scoring pour les différentes étapes
import type { StrategieTokenization } from "@/types";

/** Score étape 1 : récompense si le joueur a créé entre 4 et 12 tokens sur la phrase */
export function scorerEtape1(nbTokens: number, nbChars: number): number {
  const ratio = nbTokens / nbChars;
  // Ratio idéal autour de 0.3–0.6 (ni trop fragmenté ni tout en un)
  if (ratio >= 0.25 && ratio <= 0.65) return 100;
  if (ratio >= 0.15 && ratio < 0.25) return 75;
  if (ratio > 0.65 && ratio <= 0.85) return 60;
  return 40;
}

/** Score étape 2 : 1 point par bonne réponse / 3 questions max → ramené sur 100 */
export function scorerEtape2(reponsesCorrectes: number, total: number): number {
  return Math.round((reponsesCorrectes / total) * 100);
}

/** Score étape 3 : compare les fusions du joueur à la séquence optimale BPE */
export function scorerEtape3(
  fusionsJoueur: Array<[string, string]>,
  fusionsOptimales: Array<[string, string]>
): number {
  let correct = 0;
  const len = Math.min(fusionsJoueur.length, fusionsOptimales.length);

  for (let i = 0; i < len; i++) {
    const [ja, jb] = fusionsJoueur[i];
    const [oa, ob] = fusionsOptimales[i];
    if (ja === oa && jb === ob) correct++;
  }

  return Math.round((correct / Math.max(fusionsOptimales.length, 1)) * 100);
}

/** Score final du niveau Tokenization : moyenne pondérée des 3 étapes */
export function scorerNiveauTokenization(
  scoreE1: number,
  scoreE2: number,
  scoreE3: number
): number {
  // Étape 3 (puzzle BPE) vaut un peu plus
  return Math.round(scoreE1 * 0.25 + scoreE2 * 0.35 + scoreE3 * 0.4);
}

/** Retourne la bonne réponse pour chaque question de l'étape 2 */
export const REPONSES_ETAPE2: StrategieTokenization[] = ["mot", "caractere", "bpe"];
