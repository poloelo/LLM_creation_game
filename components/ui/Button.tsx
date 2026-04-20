"use client";
import { motion } from "framer-motion";
import type { ButtonHTMLAttributes } from "react";

type Variante = "primaire" | "secondaire" | "fantome" | "danger";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: Variante;
  taille?: "sm" | "md" | "lg";
  chargement?: boolean;
}

const styles: Record<Variante, string> = {
  primaire:
    "bg-[var(--accent-green)] text-[var(--bg-deep)] font-bold hover:brightness-110 shadow-[0_0_20px_var(--border-glow)]",
  secondaire:
    "bg-[var(--accent-purple)] text-white font-semibold hover:brightness-110",
  fantome:
    "bg-transparent border border-[var(--border)] text-[var(--text-primary)] hover:border-[var(--accent-green)] hover:text-[var(--accent-green)]",
  danger:
    "bg-transparent border border-red-500/40 text-red-400 hover:border-red-400 hover:text-red-300",
};

const tailles = {
  sm: "px-3 py-1.5 text-sm",
  md: "px-5 py-2.5 text-sm",
  lg: "px-8 py-3.5 text-base",
};

export default function Button({
  variante = "primaire",
  taille = "md",
  chargement = false,
  children,
  disabled,
  className = "",
  ...props
}: Props) {
  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      whileHover={{ scale: 1.02 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      className={[
        "rounded-lg cursor-pointer transition-all duration-200 inline-flex items-center gap-2",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-green)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-deep)]",
        "disabled:opacity-40 disabled:pointer-events-none",
        styles[variante],
        tailles[taille],
        className,
      ].join(" ")}
      disabled={disabled || chargement}
      {...(props as object)}
    >
      {chargement && (
        <span className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
      )}
      {children}
    </motion.button>
  );
}
