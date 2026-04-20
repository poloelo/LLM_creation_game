"use client";
// Étape 3 — Puzzle BPE : le joueur choisit quelles paires fusionner
import { useState, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Panel from "@/components/ui/Panel";
import Button from "@/components/ui/Button";
import TokenCapsule from "./TokenCapsule";
import { entrainerBPE, calculerTopPaires, tokeniserAvecBPE } from "@/lib/ml/tokenizer";
import { scorerEtape3 } from "@/lib/game/scoring";
import type { PaireBPE } from "@/types";

// Corpus pédagogique — assez petit pour que le joueur voie les effets
const CORPUS = [
  "le", "les", "la", "un", "une",
  "modèle", "modèles", "langage", "langages",
  "token", "tokens", "tokenisation",
  "neurone", "neurones", "réseau", "réseaux",
];

const NB_FUSIONS_PUZZLE = 5;   // Nombre de fusions que le joueur doit effectuer
const NB_CHOIX_PAR_ETAPE = 4; // Nombre d'options présentées à chaque étape

/** Construit les options de fusion pour l'étape courante du corpus actuel */
function getOptions(corpus: string[], fusionsDejaFaites: PaireBPE[]): PaireBPE[] {
  // Simuler l'état du corpus après les fusions déjà effectuées
  const { fusions: toutesOptimales } = entrainerBPE(corpus, 50);
  // Appliquer les fusions déjà faites pour avoir le bon état du vocabulaire
  const fusionsCombinees = fusionsDejaFaites;

  // Récupérer les paires disponibles après ces fusions
  const corpusActuel = corpus.map((mot) => {
    // On applique les fusions sur chaque mot pour avoir l'état actuel
    let symboles = mot.split("").concat(["</w>"]);
    for (const { paire } of fusionsCombinees) {
      const [a, b] = paire;
      const nouveaux: string[] = [];
      let i = 0;
      while (i < symboles.length) {
        if (i < symboles.length - 1 && symboles[i] === a && symboles[i + 1] === b) {
          nouveaux.push(a + b);
          i += 2;
        } else {
          nouveaux.push(symboles[i]);
          i++;
        }
      }
      symboles = nouveaux;
    }
    return symboles.join(" ").replace(" </w>", "");
  });

  const topPaires = calculerTopPaires(corpusActuel, NB_CHOIX_PAR_ETAPE * 2);

  // La paire optimale suivante (celle que l'algo BPE choisirait)
  const prochaineFusionOptimale = toutesOptimales[fusionsCombinees.length];

  // Construire les choix : la bonne réponse + des distracteurs
  const options: PaireBPE[] = [];
  if (prochaineFusionOptimale) {
    options.push(prochaineFusionOptimale);
  }
  for (const p of topPaires) {
    if (options.length >= NB_CHOIX_PAR_ETAPE) break;
    const doublon = options.some(
      (o) => o.paire[0] === p.paire[0] && o.paire[1] === p.paire[1]
    );
    if (!doublon) options.push(p);
  }

  // Mélanger les options
  return options.sort(() => Math.random() - 0.5).slice(0, NB_CHOIX_PAR_ETAPE);
}

interface Props {
  onComplete: (score: number) => void;
}

export default function Etape3({ onComplete }: Props) {
  const [fusionsJoueur, setFusionsJoueur] = useState<PaireBPE[]>([]);
  const [etapeTerminee, setEtapeTerminee] = useState(false);
  const [score, setScore] = useState<number | null>(null);
  const [selectionCourante, setSelectionCourante] = useState<PaireBPE | null>(null);

  // Calcul des fusions optimales BPE (référence)
  const fusionsOptimales = useMemo(() => {
    const { fusions } = entrainerBPE(CORPUS, NB_FUSIONS_PUZZLE);
    return fusions;
  }, []);

  // Options disponibles pour la fusion courante
  const optionsCourantes = useMemo(() => {
    if (fusionsJoueur.length >= NB_FUSIONS_PUZZLE) return [];
    return getOptions(CORPUS, fusionsJoueur);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fusionsJoueur.length]);

  // Tokenization actuelle du corpus avec les fusions du joueur
  const tokenisationActuelle = useMemo(() => {
    const phraseDemo = "les modèles de langage traitent des tokens";
    return tokeniserAvecBPE(phraseDemo, fusionsJoueur);
  }, [fusionsJoueur]);

  const fusionnerPaire = useCallback(() => {
    if (!selectionCourante) return;
    setFusionsJoueur((prev) => [...prev, selectionCourante]);
    setSelectionCourante(null);

    if (fusionsJoueur.length + 1 >= NB_FUSIONS_PUZZLE) {
      const s = scorerEtape3(
        [...fusionsJoueur, selectionCourante].map((f) => f.paire),
        fusionsOptimales.map((f) => f.paire)
      );
      setScore(s);
      setEtapeTerminee(true);
    }
  }, [selectionCourante, fusionsJoueur, fusionsOptimales]);

  const progression = fusionsJoueur.length / NB_FUSIONS_PUZZLE;

  return (
    <div className="space-y-6">
      <Panel titre="Algorithme BPE — Principe" accentCouleur="purple">
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
          BPE (Byte Pair Encoding) commence avec des caractères individuels, puis{" "}
          <strong className="text-[var(--text-primary)]">fusionne itérativement</strong> la paire
          de symboles la plus fréquente dans le corpus. Toi aussi, sélectionne la paire
          à fusionner à chaque étape !
        </p>
      </Panel>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Panneau gauche — puzzle */}
        <div className="space-y-4">
          {/* Progression */}
          <Panel titre={`Fusions : ${fusionsJoueur.length} / ${NB_FUSIONS_PUZZLE}`} accentCouleur="purple">
            <div className="w-full bg-[var(--bg-card)] rounded-full h-2 mb-4">
              <motion.div
                className="h-2 rounded-full bg-[var(--accent-purple)]"
                animate={{ width: `${progression * 100}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>

            {/* Historique des fusions */}
            {fusionsJoueur.length > 0 && (
              <div className="space-y-1.5">
                {fusionsJoueur.map((fusion, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center gap-2 text-xs font-mono"
                  >
                    <span className="text-[var(--text-muted)]">#{i + 1}</span>
                    <span className="text-[var(--text-secondary)]">
                      &quot;{fusion.paire[0]}&quot; + &quot;{fusion.paire[1]}&quot;
                    </span>
                    <span className="text-[var(--accent-purple)]">→</span>
                    <span className="px-1.5 py-0.5 rounded bg-[var(--accent-purple)]/15 text-[var(--accent-purple)] border border-[var(--accent-purple)]/30">
                      &quot;{fusion.represente}&quot;
                    </span>
                    <span className="text-[var(--text-muted)] ml-auto">
                      ×{fusion.frequence}
                    </span>
                  </motion.div>
                ))}
              </div>
            )}
          </Panel>

          {/* Options de fusion */}
          {!etapeTerminee && (
            <Panel titre="Quelle paire fusionner ?" accentCouleur="green" glow>
              <p className="text-xs text-[var(--text-secondary)] mb-4">
                Sélectionne la paire la plus fréquente dans le corpus :
              </p>
              <div className="grid grid-cols-2 gap-2">
                {optionsCourantes.map((option, i) => {
                  const isSelected =
                    selectionCourante?.paire[0] === option.paire[0] &&
                    selectionCourante?.paire[1] === option.paire[1];

                  return (
                    <motion.button
                      key={i}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setSelectionCourante(option)}
                      className={[
                        "p-3 rounded-lg border text-left transition-all duration-200 cursor-pointer",
                        "focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-green)]",
                        isSelected
                          ? "border-[var(--accent-green)] bg-[var(--accent-green)]/10"
                          : "border-[var(--border)] bg-[var(--bg-card)] hover:border-[var(--accent-green)]/40",
                      ].join(" ")}
                    >
                      <div className="font-mono text-sm font-bold text-[var(--text-primary)] mb-1">
                        &quot;{option.paire[0]}&quot;{" "}
                        <span className="text-[var(--accent-green)]">+</span>{" "}
                        &quot;{option.paire[1]}&quot;
                      </div>
                      <div className="text-xs text-[var(--text-secondary)]">
                        → &quot;{option.represente}&quot; · apparaît{" "}
                        <span className="text-[var(--accent-green)] font-bold">
                          {option.frequence}×
                        </span>
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              <div className="mt-4 flex justify-end">
                <Button
                  onClick={fusionnerPaire}
                  disabled={!selectionCourante}
                  variante="secondaire"
                >
                  Fusionner
                </Button>
              </div>
            </Panel>
          )}
        </div>

        {/* Panneau droit — visualisation tokens en temps réel */}
        <Panel titre="Tokens sur phrase de test" accentCouleur="cyan">
          <p className="text-xs text-[var(--text-secondary)] font-mono mb-1 italic">
            &quot;les modèles de langage traitent des tokens&quot;
          </p>
          <div className="flex flex-wrap gap-2 min-h-16 mt-3">
            <AnimatePresence mode="popLayout">
              {tokenisationActuelle.tokens.map((token, i) => (
                <TokenCapsule
                  key={`${token.texte}-${i}-${fusionsJoueur.length}`}
                  token={token}
                  afficherId
                  taille="md"
                  delai={i * 0.04}
                />
              ))}
            </AnimatePresence>
          </div>

          <div className="flex gap-4 mt-4 pt-4 border-t border-[var(--border)]">
            <div className="text-center">
              <p className="text-lg font-mono font-bold text-[var(--accent-cyan)]">
                {tokenisationActuelle.longueurSequence}
              </p>
              <p className="text-xs text-[var(--text-secondary)]">tokens</p>
            </div>
            <div className="text-center">
              <p className="text-lg font-mono font-bold text-[var(--accent-cyan)]">
                {tokenisationActuelle.tailleVocab}
              </p>
              <p className="text-xs text-[var(--text-secondary)]">vocab</p>
            </div>
            <div className="text-center">
              <p className="text-lg font-mono font-bold text-[var(--accent-cyan)]">
                {fusionsJoueur.length}
              </p>
              <p className="text-xs text-[var(--text-secondary)]">fusions</p>
            </div>
          </div>
        </Panel>
      </div>

      {/* Résultat final */}
      <AnimatePresence>
        {etapeTerminee && score !== null && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Panel accentCouleur={score >= 60 ? "green" : "purple"} glow={score >= 60}>
              <div className="flex items-start justify-between flex-wrap gap-4">
                <div className="flex-1">
                  <p className="font-bold text-[var(--text-primary)] mb-2">
                    {score === 100
                      ? "Algorithme parfait ! Tu penses comme BPE."
                      : score >= 60
                      ? "Bonne intuition ! Tu as suivi la logique BPE pour l'essentiel."
                      : "BPE sélectionne toujours la paire la plus fréquente — pas forcément la plus courte."}
                  </p>
                  <div className="space-y-1">
                    <p className="text-xs text-[var(--text-secondary)]">
                      Séquence optimale BPE :
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {fusionsOptimales.map((f, i) => (
                        <span
                          key={i}
                          className="text-xs font-mono px-2 py-0.5 rounded border border-[var(--accent-green)]/30 bg-[var(--accent-green)]/10 text-[var(--accent-green)]"
                        >
                          &quot;{f.paire[0]}&quot;+&quot;{f.paire[1]}&quot; → &quot;{f.represente}&quot;
                        </span>
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-[var(--text-secondary)] mt-3">
                    Score :{" "}
                    <span className="text-[var(--accent-green)] font-mono font-bold">
                      +{score} pts
                    </span>
                  </p>
                </div>
                <Button onClick={() => onComplete(score)} taille="lg">
                  Terminer le niveau →
                </Button>
              </div>
            </Panel>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
