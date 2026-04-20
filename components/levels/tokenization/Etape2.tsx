"use client";
// Étape 2 — Comparaison des 3 stratégies de tokenization + quiz
import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Panel from "@/components/ui/Panel";
import Button from "@/components/ui/Button";
import TokenCapsule from "./TokenCapsule";
import { tokeniserParCaractere, tokeniserParMot, tokeniserAvecBPE, entrainerBPE } from "@/lib/ml/tokenizer";
import { scorerEtape2, REPONSES_ETAPE2 } from "@/lib/game/scoring";
import type { StrategieTokenization } from "@/types";

const PHRASE = "Les transformers révolutionnent le traitement du langage";

// Corpus simple pour entraîner un BPE de démo
const CORPUS_BPE = PHRASE.toLowerCase().split(" ");

const QUESTIONS = [
  "Quelle stratégie produit le plus petit vocabulaire ?",
  "Quelle stratégie gère le mieux les mots inconnus ?",
  "Quelle stratégie offre le meilleur compromis vocabulaire / longueur ?",
];

const EXPLICATIONS: Record<StrategieTokenization, string> = {
  mot: "✓ La tokenization par mot crée un token par mot unique — peu de tokens sur un petit corpus, mais le vocabulaire explose sur de grands textes.",
  caractere: "✓ La tokenization caractère par caractère représente n'importe quel texte sans jamais avoir de token inconnu, mais produit des séquences très longues.",
  bpe: "✓ BPE (Byte Pair Encoding) fusionne les paires les plus fréquentes — c'est le meilleur compromis et la stratégie de GPT-2, GPT-4, LLaMA...",
};

const NOMS_STRATEGIES: Record<StrategieTokenization, string> = {
  caractere: "Caractère",
  mot: "Mot",
  bpe: "BPE",
};

const ACCENTUATION: Record<StrategieTokenization, "green" | "purple" | "blue"> = {
  caractere: "green",
  mot: "blue",
  bpe: "purple",
};

interface Props {
  onComplete: (score: number) => void;
}

export default function Etape2({ onComplete }: Props) {
  const [reponses, setReponses] = useState<Record<number, StrategieTokenization | null>>({
    0: null, 1: null, 2: null,
  });
  const [valide, setValide] = useState(false);
  const [score, setScore] = useState<number | null>(null);

  // Calcul des tokenizations (mémoïsé car coûteux)
  const tokenisations = useMemo(() => {
    const { fusions } = entrainerBPE(CORPUS_BPE, 8);
    return {
      caractere: tokeniserParCaractere(PHRASE),
      mot: tokeniserParMot(PHRASE),
      bpe: tokeniserAvecBPE(PHRASE, fusions),
    };
  }, []);

  const selectionnerReponse = (questionIndex: number, strategie: StrategieTokenization) => {
    if (valide) return;
    setReponses((prev) => ({ ...prev, [questionIndex]: strategie }));
  };

  const toutesRepondues = Object.values(reponses).every((r) => r !== null);

  const handleValider = () => {
    const correctes = REPONSES_ETAPE2.filter(
      (bonne, i) => reponses[i] === bonne
    ).length;
    const s = scorerEtape2(correctes, QUESTIONS.length);
    setScore(s);
    setValide(true);
  };

  const handleSuivant = () => onComplete(score ?? 0);

  const strategies: StrategieTokenization[] = ["caractere", "mot", "bpe"];

  return (
    <div className="space-y-6">
      <Panel titre="Trois stratégies, une seule phrase" accentCouleur="purple">
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
          Observe comment la même phrase est tokenisée différemment selon la stratégie.
          Les <strong className="text-[var(--text-primary)]">capsules colorées</strong> représentent
          les tokens — chaque couleur est un token unique dans le vocabulaire.
        </p>
      </Panel>

      {/* Visualisation des 3 stratégies */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {strategies.map((strat) => {
          const resultat = tokenisations[strat];
          return (
            <Panel
              key={strat}
              titre={NOMS_STRATEGIES[strat]}
              accentCouleur={ACCENTUATION[strat]}
            >
              {/* Stats */}
              <div className="flex justify-between text-xs font-mono mb-3">
                <span className="text-[var(--text-secondary)]">
                  {resultat.longueurSequence} tokens
                </span>
                <span className="text-[var(--text-secondary)]">
                  vocab: {resultat.tailleVocab}
                </span>
              </div>

              {/* Tokens visuels */}
              <div className="flex flex-wrap gap-1.5 min-h-16">
                {resultat.tokens.map((token, i) => (
                  <TokenCapsule
                    key={i}
                    token={token}
                    taille="sm"
                    delai={i * 0.02}
                  />
                ))}
              </div>
            </Panel>
          );
        })}
      </div>

      {/* Questions */}
      <div className="space-y-4">
        {QUESTIONS.map((question, qi) => (
          <Panel key={qi} titre={`Question ${qi + 1}`} accentCouleur="green">
            <p className="text-sm text-[var(--text-primary)] font-medium mb-4">
              {question}
            </p>

            <div className="flex flex-wrap gap-2">
              {strategies.map((strat) => {
                const selected = reponses[qi] === strat;
                const correct = REPONSES_ETAPE2[qi] === strat;
                const incorrect = valide && selected && !correct;
                const revele = valide && correct;

                return (
                  <motion.button
                    key={strat}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => selectionnerReponse(qi, strat)}
                    disabled={valide}
                    className={[
                      "px-4 py-2 rounded-lg border text-sm font-mono font-medium transition-all duration-200 cursor-pointer",
                      "focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-green)]",
                      "disabled:cursor-default",
                      revele
                        ? "border-[var(--accent-green)] bg-[var(--accent-green)]/15 text-[var(--accent-green)]"
                        : incorrect
                        ? "border-red-500/50 bg-red-500/10 text-red-400"
                        : selected
                        ? "border-[var(--accent-purple)] bg-[var(--accent-purple)]/15 text-[var(--accent-purple)]"
                        : "border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:border-[var(--accent-purple)]/50 hover:text-[var(--text-primary)]",
                    ].join(" ")}
                  >
                    {revele && "✓ "}
                    {incorrect && "✗ "}
                    {NOMS_STRATEGIES[strat]}
                  </motion.button>
                );
              })}
            </div>

            {/* Explication après validation */}
            <AnimatePresence>
              {valide && (
                <motion.p
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="text-xs text-[var(--text-secondary)] mt-3 leading-relaxed border-t border-[var(--border)] pt-3"
                >
                  {EXPLICATIONS[REPONSES_ETAPE2[qi]]}
                </motion.p>
              )}
            </AnimatePresence>
          </Panel>
        ))}
      </div>

      {/* Résultat final et bouton suivant */}
      <AnimatePresence>
        {valide && score !== null && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Panel accentCouleur={score >= 66 ? "green" : "blue"} glow={score >= 66}>
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                  <p className="font-bold text-[var(--text-primary)] mb-1">
                    {score === 100
                      ? "Parfait ! Tu maîtrises les stratégies de tokenization."
                      : score >= 66
                      ? "Bien joué ! Quelques subtilités à retenir."
                      : "Continue — relis les explications pour mémoriser."}
                  </p>
                  <p className="text-sm text-[var(--text-secondary)]">
                    {REPONSES_ETAPE2.filter((b, i) => reponses[i] === b).length} / {QUESTIONS.length} bonnes réponses ·{" "}
                    <span className="text-[var(--accent-green)] font-mono font-bold">
                      +{score} pts
                    </span>
                  </p>
                </div>
                <Button onClick={handleSuivant} taille="lg">
                  Étape suivante →
                </Button>
              </div>
            </Panel>
          </motion.div>
        )}
      </AnimatePresence>

      {!valide && (
        <div className="flex justify-end">
          <Button onClick={handleValider} disabled={!toutesRepondues}>
            Valider mes réponses
          </Button>
        </div>
      )}
    </div>
  );
}
