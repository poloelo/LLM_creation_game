"use client";
import { motion } from "framer-motion";
import Link from "next/link";
import type { LevelMeta, LevelProgress } from "@/types";
import BarreProgression from "@/components/ui/BarreProgression";

interface Props {
  meta: LevelMeta;
  progress: LevelProgress;
  index: number;
}

const couleursAccent: Record<string, string> = {
  tokenization: "var(--accent-green)",
  embeddings:   "var(--accent-cyan)",
  attention:    "var(--accent-blue)",
  transformer:  "var(--accent-purple)",
  training:     "#f59e0b",
  finetuning:   "#ec4899",
};

export default function LevelCard({ meta, progress, index }: Props) {
  const estVerrouille = progress.status === "locked";
  const estComplete = progress.status === "completed";
  const couleur = couleursAccent[meta.id] ?? "var(--accent-green)";

  const contenu = (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.4 }}
      whileHover={!estVerrouille ? { y: -4, transition: { duration: 0.2 } } : {}}
      className={[
        "relative rounded-xl border p-5 transition-all duration-300 group",
        "bg-[var(--bg-panel)]",
        estVerrouille
          ? "border-[var(--border)] opacity-50 cursor-not-allowed"
          : "border-[var(--border)] cursor-pointer hover:border-opacity-80",
        !estVerrouille
          ? "hover:shadow-[0_0_30px_color-mix(in_srgb,var(--c)_20%,transparent)]"
          : "",
      ].join(" ")}
      style={{ "--c": couleur } as React.CSSProperties}
    >
      {/* Numéro de niveau */}
      <div className="flex items-start justify-between mb-4">
        <span
          className="text-xs font-mono font-bold px-2 py-1 rounded"
          style={{
            color: estVerrouille ? "var(--text-muted)" : couleur,
            background: estVerrouille
              ? "var(--bg-card)"
              : `color-mix(in srgb, ${couleur} 15%, transparent)`,
          }}
        >
          {String(meta.ordre).padStart(2, "0")}
        </span>

        {/* Badge d'état */}
        {estVerrouille && (
          <span className="text-[var(--text-muted)] text-lg">🔒</span>
        )}
        {estComplete && (
          <span
            className="text-xs font-mono px-2 py-1 rounded font-bold"
            style={{
              color: couleur,
              background: `color-mix(in srgb, ${couleur} 15%, transparent)`,
            }}
          >
            ✓ Complété
          </span>
        )}
      </div>

      {/* Icône + titre */}
      <div className="flex items-center gap-3 mb-2">
        <span className="text-2xl">{meta.icon}</span>
        <div>
          <h3
            className="font-bold text-base"
            style={{ color: estVerrouille ? "var(--text-secondary)" : "var(--text-primary)" }}
          >
            {meta.titre}
          </h3>
          <p
            className="text-xs font-mono"
            style={{ color: estVerrouille ? "var(--text-muted)" : couleur }}
          >
            {meta.concept}
          </p>
        </div>
      </div>

      <p className="text-xs text-[var(--text-secondary)] leading-relaxed mb-4">
        {meta.description}
      </p>

      {/* Barre de progression si débloqué ou complété */}
      {!estVerrouille && (
        <BarreProgression
          valeur={progress.score}
          afficherLabel={progress.score > 0}
          hauteur={4}
        />
      )}

      {/* Ligne d'accentuation gauche */}
      {!estVerrouille && (
        <div
          className="absolute left-0 top-4 bottom-4 w-0.5 rounded-full transition-all duration-300 group-hover:top-2 group-hover:bottom-2"
          style={{ background: couleur }}
        />
      )}
    </motion.div>
  );

  if (estVerrouille) return contenu;

  return (
    <Link href={`/levels/${meta.id}`} className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-green)] rounded-xl">
      {contenu}
    </Link>
  );
}
