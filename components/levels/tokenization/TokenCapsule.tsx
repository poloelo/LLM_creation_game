"use client";
// Capsule visuelle représentant un token
import { motion } from "framer-motion";
import type { Token } from "@/types";

const COULEURS_TOKEN = [
  { bg: "#f59e0b22", border: "#f59e0b", text: "#f59e0b" },  // amber
  { bg: "#10b98122", border: "#10b981", text: "#10b981" },  // emerald
  { bg: "#3b82f622", border: "#3b82f6", text: "#3b82f6" },  // blue
  { bg: "#ec489922", border: "#ec4899", text: "#ec4899" },  // pink
  { bg: "#8b5cf622", border: "#8b5cf6", text: "#8b5cf6" },  // violet
  { bg: "#ef444422", border: "#ef4444", text: "#ef4444" },  // red
  { bg: "#06b6d422", border: "#06b6d4", text: "#06b6d4" },  // cyan
  { bg: "#84cc1622", border: "#84cc16", text: "#84cc16" },  // lime
];

interface Props {
  token: Token;
  afficherId?: boolean;
  taille?: "sm" | "md" | "lg";
  delai?: number;
  surbrillance?: boolean;
}

const tailleStyles = {
  sm: "px-1.5 py-0.5 text-xs",
  md: "px-2.5 py-1 text-sm",
  lg: "px-4 py-2 text-base",
};

export default function TokenCapsule({
  token,
  afficherId = false,
  taille = "md",
  delai = 0,
  surbrillance = false,
}: Props) {
  const couleur = COULEURS_TOKEN[token.couleurIndex % COULEURS_TOKEN.length];

  return (
    <motion.span
      initial={{ opacity: 0, scale: 0.7 }}
      animate={{
        opacity: 1,
        scale: 1,
        boxShadow: surbrillance ? `0 0 12px ${couleur.border}` : "none",
      }}
      transition={{ delay: delai, type: "spring", stiffness: 400, damping: 20 }}
      className={[
        "inline-flex flex-col items-center gap-0.5 rounded-lg border font-mono cursor-default select-none",
        tailleStyles[taille],
      ].join(" ")}
      style={{
        background: couleur.bg,
        borderColor: couleur.border,
        color: couleur.text,
      }}
      title={`Token ID: ${token.id} — "${token.texte}"`}
    >
      <span className="leading-tight whitespace-pre">{token.texte || "␣"}</span>
      {afficherId && (
        <span
          className="text-[9px] opacity-60 leading-none"
          style={{ color: couleur.text }}
        >
          {token.id}
        </span>
      )}
    </motion.span>
  );
}
