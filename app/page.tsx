"use client";
// Page d'accueil — menu principal avec sélection des niveaux
import { motion } from "framer-motion";
import { useProgressStore } from "@/stores/progress";
import LevelCard from "@/components/game/LevelCard";
import BarreProgression from "@/components/ui/BarreProgression";
import type { LevelMeta } from "@/types";

const NIVEAUX_META: LevelMeta[] = [
  {
    id: "tokenization",
    ordre: 1,
    titre: "Tokenization",
    description: "Découpe le texte en unités que la machine peut comprendre",
    concept: "Tokens & Vocabulaire",
    icon: "✂️",
    couleur: "accent-green",
    totalSteps: 3,
  },
  {
    id: "embeddings",
    ordre: 2,
    titre: "Embeddings",
    description: "Représente les mots comme des points dans l'espace vectoriel",
    concept: "Vecteurs & Similarité",
    icon: "📐",
    couleur: "accent-cyan",
    totalSteps: 3,
  },
  {
    id: "attention",
    ordre: 3,
    titre: "Attention",
    description: "Quels mots influencent quels autres mots dans la phrase ?",
    concept: "Self-Attention & Scores",
    icon: "👁️",
    couleur: "accent-blue",
    totalSteps: 3,
  },
  {
    id: "transformer",
    ordre: 4,
    titre: "Transformer Block",
    description: "Empile les couches et ajoute les connexions résiduelles",
    concept: "Architecture & Résidus",
    icon: "🧱",
    couleur: "accent-purple",
    totalSteps: 3,
  },
  {
    id: "training",
    ordre: 5,
    titre: "Training Loop",
    description: "Minimise la loss par descente de gradient visualisée",
    concept: "Loss & Backpropagation",
    icon: "📉",
    couleur: "accent-blue",
    totalSteps: 3,
  },
  {
    id: "finetuning",
    ordre: 6,
    titre: "Fine-tuning & RLHF",
    description: "Spécialise le modèle pour une tâche précise avec du feedback humain",
    concept: "RLHF & Adaptation",
    icon: "🎯",
    couleur: "accent-purple",
    totalSteps: 3,
  },
];

export default function PageAccueil() {
  const levels = useProgressStore((s) => s.levels);
  const pourcentageGlobal = useProgressStore((s) => s.pourcentageGlobal);
  const reinitialiser = useProgressStore((s) => s.reinitialiser);

  const niveauxDebloques = Object.values(levels).filter(
    (l) => l.status !== "locked"
  ).length;

  return (
    <main className="min-h-screen bg-grid relative overflow-hidden">
      {/* Fond ambiant — cercles de lumière */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-[var(--accent-green)]/5 blur-3xl" />
        <div className="absolute top-1/2 -right-40 w-80 h-80 rounded-full bg-[var(--accent-purple)]/5 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 w-72 h-72 rounded-full bg-[var(--accent-blue)]/4 blur-3xl" />
      </div>

      <div className="relative max-w-5xl mx-auto px-4 py-16">
        {/* En-tête */}
        <header className="text-center mb-16">
          {/* Badge version */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[var(--accent-green)]/30 bg-[var(--accent-green)]/5 mb-6"
          >
            <span className="w-2 h-2 rounded-full bg-[var(--accent-green)] animate-pulse" />
            <span className="text-xs font-mono text-[var(--accent-green)]">
              Holberton School — Projet Portfolio
            </span>
          </motion.div>

          {/* Titre principal avec effet glitch */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-6xl sm:text-7xl font-black tracking-tight mb-4 animate-glitch"
          >
            <span className="text-glow text-[var(--accent-green)]">LLM</span>
            <span className="text-[var(--text-primary)]"> Quest</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-[var(--text-secondary)] text-lg max-w-xl mx-auto mb-8"
          >
            Construis ton propre modèle de langage — étape par étape, concept par concept.
          </motion.p>

          {/* Progression globale */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="inline-flex flex-col items-center gap-2 w-full max-w-sm mx-auto"
          >
            <div className="flex w-full justify-between text-xs font-mono text-[var(--text-secondary)]">
              <span>Progression globale</span>
              <span>
                {niveauxDebloques} / {NIVEAUX_META.length} niveaux débloqués
              </span>
            </div>
            <BarreProgression
              valeur={pourcentageGlobal()}
              afficherLabel
              hauteur={8}
            />
          </motion.div>
        </header>

        {/* Grille des niveaux */}
        <section aria-label="Sélection du niveau">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {NIVEAUX_META.map((meta, i) => (
              <LevelCard
                key={meta.id}
                meta={meta}
                progress={levels[meta.id]}
                index={i}
              />
            ))}
          </div>
        </section>

        {/* Footer */}
        <motion.footer
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-16 text-center"
        >
          <p className="text-xs text-[var(--text-muted)] font-mono mb-3">
            Stack : Next.js · TypeScript · Tailwind · Framer Motion · Zustand
          </p>
          <button
            onClick={reinitialiser}
            className="text-xs text-[var(--text-muted)] hover:text-red-400 transition-colors font-mono underline underline-offset-2 cursor-pointer"
          >
            Réinitialiser la progression
          </button>
        </motion.footer>
      </div>
    </main>
  );
}
