"use client";
import { motion } from "framer-motion";

interface Props {
  valeur: number;      // 0–100
  couleur?: "green" | "purple" | "blue";
  hauteur?: number;
  afficherLabel?: boolean;
}

const couleurs = {
  green: "bg-[var(--accent-green)]",
  purple: "bg-[var(--accent-purple)]",
  blue: "bg-[var(--accent-blue)]",
};

export default function BarreProgression({
  valeur,
  couleur = "green",
  hauteur = 6,
  afficherLabel = false,
}: Props) {
  return (
    <div className="flex items-center gap-3 w-full">
      <div
        className="flex-1 rounded-full bg-[var(--bg-card)] overflow-hidden"
        style={{ height: hauteur }}
        role="progressbar"
        aria-valuenow={valeur}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <motion.div
          className={`h-full rounded-full ${couleurs[couleur]}`}
          initial={{ width: 0 }}
          animate={{ width: `${valeur}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />
      </div>
      {afficherLabel && (
        <span className="text-xs font-mono text-[var(--text-secondary)] w-8 text-right">
          {valeur}%
        </span>
      )}
    </div>
  );
}
