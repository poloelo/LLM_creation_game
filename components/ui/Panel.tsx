// Panneau de base réutilisable — fond sombre avec bordure stylisée
import type { HTMLAttributes } from "react";

interface Props extends HTMLAttributes<HTMLDivElement> {
  titre?: string;
  accentCouleur?: "green" | "purple" | "blue" | "cyan";
  glow?: boolean;
}

const accentBorders = {
  green: "border-[var(--accent-green)]/30",
  purple: "border-[var(--accent-purple)]/30",
  blue: "border-[var(--accent-blue)]/30",
  cyan: "border-[var(--accent-cyan)]/30",
};

const accentTitres = {
  green: "text-[var(--accent-green)]",
  purple: "text-[var(--accent-purple)]",
  blue: "text-[var(--accent-blue)]",
  cyan: "text-[var(--accent-cyan)]",
};

export default function Panel({
  titre,
  accentCouleur = "green",
  glow = false,
  children,
  className = "",
  ...props
}: Props) {
  return (
    <div
      className={[
        "rounded-xl border bg-[var(--bg-panel)] p-5",
        accentBorders[accentCouleur],
        glow ? "shadow-[0_0_30px_var(--border-glow)]" : "",
        className,
      ].join(" ")}
      {...props}
    >
      {titre && (
        <p
          className={[
            "text-xs font-mono font-bold uppercase tracking-widest mb-4",
            accentTitres[accentCouleur],
          ].join(" ")}
        >
          {titre}
        </p>
      )}
      {children}
    </div>
  );
}
