"use client";
// Orchestrateur du niveau Tokenization — gère la progression entre les 3 étapes
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useProgressStore } from "@/stores/progress";
import { scorerNiveauTokenization } from "@/lib/game/scoring";
import HUD from "@/components/game/HUD";
import Etape1 from "./Etape1";
import Etape2 from "./Etape2";
import Etape3 from "./Etape3";
import Button from "@/components/ui/Button";
import { useRouter } from "next/navigation";

const TOTAL_ETAPES = 3;

const TITRES_ETAPES = [
  "Découverte — Tokenize toi-même",
  "Comparaison des stratégies",
  "Puzzle BPE",
];

export default function NiveauTokenization() {
  const router = useRouter();
  const completerEtape = useProgressStore((s) => s.completerEtape);
  const completerNiveau = useProgressStore((s) => s.completerNiveau);

  const [etapeActuelle, setEtapeActuelle] = useState<1 | 2 | 3>(1);
  const [scores, setScores] = useState<Record<number, number>>({});
  const [niveauTermine, setNiveauTermine] = useState(false);
  const [scoreTotal, setScoreTotal] = useState(0);

  const scoreAffiche = Object.values(scores).reduce((a, b) => a + b, 0);

  const handleEtapeComplete = (etape: 1 | 2 | 3, score: number) => {
    const nouveauxScores = { ...scores, [etape]: score };
    setScores(nouveauxScores);
    completerEtape("tokenization", etape, score);

    if (etape < TOTAL_ETAPES) {
      setEtapeActuelle((etape + 1) as 1 | 2 | 3);
    } else {
      // Niveau terminé — calcul du score final
      const scoreFinal = scorerNiveauTokenization(
        nouveauxScores[1] ?? 0,
        nouveauxScores[2] ?? 0,
        nouveauxScores[3] ?? 0
      );
      setScoreTotal(scoreFinal);
      completerNiveau("tokenization", scoreFinal);
      setNiveauTermine(true);
    }
  };

  if (niveauTermine) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-lg w-full text-center space-y-6"
        >
          {/* Étoiles */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="text-6xl"
          >
            {scoreTotal >= 80 ? "🏆" : scoreTotal >= 60 ? "⭐" : "🎯"}
          </motion.div>

          <div>
            <h2 className="text-3xl font-black text-[var(--accent-green)] mb-2">
              Niveau terminé !
            </h2>
            <p className="text-[var(--text-secondary)]">
              Tu maîtrises maintenant les bases de la tokenization.
            </p>
          </div>

          {/* Scores par étape */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-panel)] p-5 text-left space-y-3">
            {[1, 2, 3].map((e) => (
              <div key={e} className="flex justify-between items-center font-mono text-sm">
                <span className="text-[var(--text-secondary)]">
                  Étape {e} — {TITRES_ETAPES[e - 1]}
                </span>
                <span className="text-[var(--accent-green)] font-bold">
                  {scores[e] ?? 0} pts
                </span>
              </div>
            ))}
            <div className="border-t border-[var(--border)] pt-3 flex justify-between items-center font-bold">
              <span className="text-[var(--text-primary)]">Score final</span>
              <span className="text-xl text-[var(--accent-green)] font-mono">
                {scoreTotal} / 100
              </span>
            </div>
          </div>

          <div className="flex gap-3 justify-center flex-wrap">
            <Button
              variante="fantome"
              onClick={() => {
                setEtapeActuelle(1);
                setScores({});
                setNiveauTermine(false);
              }}
            >
              Rejouer
            </Button>
            <Button onClick={() => router.push("/")}>
              Retour au menu →
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <HUD
        levelId="tokenization"
        titreLvl="Tokenization"
        etapeActuelle={etapeActuelle}
        totalEtapes={TOTAL_ETAPES}
        score={scoreAffiche}
      />

      <div className="flex-1 max-w-5xl mx-auto w-full px-4 py-8">
        {/* En-tête de l'étape */}
        <motion.div
          key={etapeActuelle}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-2">
            <span className="text-xs font-mono text-[var(--accent-green)] px-2 py-1 rounded border border-[var(--accent-green)]/30 bg-[var(--accent-green)]/5">
              Étape {etapeActuelle} / {TOTAL_ETAPES}
            </span>
          </div>
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">
            {TITRES_ETAPES[etapeActuelle - 1]}
          </h2>
        </motion.div>

        {/* Contenu de l'étape */}
        <AnimatePresence mode="wait">
          <motion.div
            key={etapeActuelle}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.3 }}
          >
            {etapeActuelle === 1 && (
              <Etape1 onComplete={(score) => handleEtapeComplete(1, score)} />
            )}
            {etapeActuelle === 2 && (
              <Etape2 onComplete={(score) => handleEtapeComplete(2, score)} />
            )}
            {etapeActuelle === 3 && (
              <Etape3 onComplete={(score) => handleEtapeComplete(3, score)} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
