"use client";
// HUD affiché en haut de chaque niveau
import { motion } from "framer-motion";
import Link from "next/link";
import type { LevelId } from "@/types";
import BarreProgression from "@/components/ui/BarreProgression";

interface Props {
  levelId: LevelId;
  titreLvl: string;
  etapeActuelle: number;
  totalEtapes: number;
  score: number;
}

export default function HUD({ titreLvl, etapeActuelle, totalEtapes, score }: Props) {
  const pctEtapes = Math.round(((etapeActuelle - 1) / totalEtapes) * 100);

  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--bg-deep)]/90 backdrop-blur-sm"
    >
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-4">
        {/* Retour accueil */}
        <Link
          href="/"
          className="text-[var(--text-secondary)] hover:text-[var(--accent-green)] transition-colors text-sm font-mono focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-green)] rounded"
          aria-label="Retour au menu"
        >
          ← Menu
        </Link>

        <div className="w-px h-5 bg-[var(--border)]" />

        {/* Nom du niveau */}
        <span className="text-[var(--accent-green)] font-mono font-bold text-sm hidden sm:block">
          {titreLvl}
        </span>

        {/* Barre de progression des étapes */}
        <div className="flex-1 flex items-center gap-3">
          <span className="text-xs text-[var(--text-secondary)] font-mono whitespace-nowrap">
            Étape {etapeActuelle}/{totalEtapes}
          </span>
          <BarreProgression valeur={pctEtapes} hauteur={4} />
        </div>

        {/* Score */}
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-[var(--text-secondary)] font-mono">Score</span>
          <motion.span
            key={score}
            initial={{ scale: 1.3, color: "var(--accent-green)" }}
            animate={{ scale: 1, color: "var(--text-primary)" }}
            className="font-mono font-bold text-sm"
          >
            {score}
          </motion.span>
        </div>
      </div>
    </motion.header>
  );
}
