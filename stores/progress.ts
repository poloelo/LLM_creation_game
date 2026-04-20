"use client";
// Store Zustand — progression du joueur persistée en localStorage
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { LevelId, LevelProgress, PlayerProgress } from "@/types";

// Progression initiale : seul le niveau 1 est débloqué
const progressionInitiale: PlayerProgress = {
  levels: {
    tokenization: { status: "unlocked", score: 0, stepsCompleted: [] },
    embeddings:   { status: "locked",   score: 0, stepsCompleted: [] },
    attention:    { status: "locked",   score: 0, stepsCompleted: [] },
    transformer:  { status: "locked",   score: 0, stepsCompleted: [] },
    training:     { status: "locked",   score: 0, stepsCompleted: [] },
    finetuning:   { status: "locked",   score: 0, stepsCompleted: [] },
  },
  totalScore: 0,
  lastPlayedAt: new Date().toISOString(),
};

/** Ordre des niveaux pour débloquer le suivant automatiquement */
const ORDRE_NIVEAUX: LevelId[] = [
  "tokenization",
  "embeddings",
  "attention",
  "transformer",
  "training",
  "finetuning",
];

interface ProgressStore extends PlayerProgress {
  // Marquer une étape comme complétée (sans finir le niveau)
  completerEtape: (levelId: LevelId, etape: number, scoreEtape: number) => void;
  // Finir un niveau avec un score final
  completerNiveau: (levelId: LevelId, score: number) => void;
  // Réinitialiser la progression complète
  reinitialiser: () => void;
  // Calcul du pourcentage global
  pourcentageGlobal: () => number;
}

export const useProgressStore = create<ProgressStore>()(
  persist(
    (set, get) => ({
      ...progressionInitiale,

      completerEtape: (levelId, etape, scoreEtape) => {
        set((state) => {
          const niveau = state.levels[levelId];
          const etapesDejaFaites = niveau.stepsCompleted;
          if (etapesDejaFaites.includes(etape)) return state;

          return {
            levels: {
              ...state.levels,
              [levelId]: {
                ...niveau,
                stepsCompleted: [...etapesDejaFaites, etape],
                // Score partiel : moyenne des étapes complétées
                score: Math.round(
                  (niveau.score * etapesDejaFaites.length + scoreEtape) /
                    (etapesDejaFaites.length + 1)
                ),
              },
            },
            lastPlayedAt: new Date().toISOString(),
          };
        });
      },

      completerNiveau: (levelId, score) => {
        set((state) => {
          const indexActuel = ORDRE_NIVEAUX.indexOf(levelId);
          const niveauSuivant = ORDRE_NIVEAUX[indexActuel + 1];

          const updatedLevels: PlayerProgress["levels"] = {
            ...state.levels,
            [levelId]: {
              ...state.levels[levelId],
              status: "completed",
              score,
              completedAt: new Date().toISOString(),
            },
          };

          // Débloquer le niveau suivant
          if (niveauSuivant && updatedLevels[niveauSuivant].status === "locked") {
            updatedLevels[niveauSuivant] = {
              ...updatedLevels[niveauSuivant],
              status: "unlocked",
            };
          }

          const totalScore = Object.values(updatedLevels).reduce(
            (acc, lvl) => acc + lvl.score,
            0
          );

          return {
            levels: updatedLevels,
            totalScore,
            lastPlayedAt: new Date().toISOString(),
          };
        });
      },

      reinitialiser: () => {
        set({ ...progressionInitiale, lastPlayedAt: new Date().toISOString() });
      },

      pourcentageGlobal: () => {
        const { levels } = get();
        const total = Object.values(levels).length;
        const completes = Object.values(levels).filter(
          (lvl) => lvl.status === "completed"
        ).length;
        return Math.round((completes / total) * 100);
      },
    }),
    {
      name: "llm-quest-progression",
    }
  )
);
