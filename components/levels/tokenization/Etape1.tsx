"use client";
// Étape 1 — Le joueur tokenize manuellement en cliquant entre les caractères
import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Panel from "@/components/ui/Panel";
import Button from "@/components/ui/Button";
import TokenCapsule from "./TokenCapsule";
import type { Token } from "@/types";
import { scorerEtape1 } from "@/lib/game/scoring";

const PHRASE = "Les modèles de langage lisent des tokens";

// Attribue une couleur par groupe de tokens séparés
function construireTokens(phrase: string, separateurs: Set<number>): Token[] {
  const tokens: Token[] = [];
  let debut = 0;
  let couleurIndex = 0;

  for (let i = 0; i <= phrase.length; i++) {
    if (i === phrase.length || separateurs.has(i)) {
      const texte = phrase.slice(debut, i);
      if (texte.trim()) {
        tokens.push({ id: tokens.length, texte, couleurIndex: couleurIndex % 8 });
        couleurIndex++;
      }
      debut = i;
    }
  }
  return tokens;
}

// Taille du vocabulaire unique (tokens distincts en minuscules)
function calculerVocab(tokens: Token[]): string[] {
  return [...new Set(tokens.map((t) => t.texte.toLowerCase().trim()))].filter(Boolean);
}

interface Props {
  onComplete: (score: number) => void;
}

export default function Etape1({ onComplete }: Props) {
  // Set d'indices où le joueur a placé un séparateur
  const [separateurs, setSeparateurs] = useState<Set<number>>(new Set());
  const [valide, setValide] = useState(false);
  const [score, setScore] = useState<number | null>(null);

  const toggleSeparateur = (index: number) => {
    if (valide) return;
    setSeparateurs((prev) => {
      const next = new Set(prev);
      next.has(index) ? next.delete(index) : next.add(index);
      return next;
    });
  };

  const tokens = useMemo(
    () => construireTokens(PHRASE, separateurs),
    [separateurs]
  );
  const vocab = useMemo(() => calculerVocab(tokens), [tokens]);

  const handleValider = () => {
    const s = scorerEtape1(tokens.length, PHRASE.length);
    setScore(s);
    setValide(true);
  };

  const handleSuivant = () => onComplete(score ?? 0);

  // Construit l'affichage caractère par caractère avec zones cliquables entre eux
  const chars = PHRASE.split("");

  return (
    <div className="space-y-6">
      <Panel titre="Concept" accentCouleur="green">
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
          Une machine ne &quot;lit&quot; pas des mots comme toi. Elle découpe le texte en{" "}
          <strong className="text-[var(--accent-green)]">tokens</strong> — des unités
          numériques. Clique <strong className="text-[var(--text-primary)]">entre les caractères</strong>{" "}
          pour placer tes séparateurs et définir ta propre stratégie.
        </p>
      </Panel>

      {/* Zone de tokenization interactive */}
      <Panel titre="Tokenize cette phrase" accentCouleur="green" glow>
        <div
          className="flex flex-wrap items-center gap-0 p-4 rounded-lg bg-[var(--bg-card)] border border-[var(--border)] font-mono text-lg leading-loose select-none"
          role="group"
          aria-label="Phrase à tokenizer — clique entre les caractères"
        >
          {chars.map((char, i) => (
            <span key={i} className="inline-flex items-center">
              {/* Zone séparateur cliquable */}
              <button
                onClick={() => toggleSeparateur(i)}
                className={[
                  "inline-block w-3 h-7 rounded transition-all duration-150 cursor-pointer",
                  "focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent-green)]",
                  separateurs.has(i)
                    ? "bg-[var(--accent-green)] opacity-80 w-1"
                    : "hover:bg-[var(--accent-green)]/30 hover:w-1.5",
                ].join(" ")}
                aria-label={`Séparateur avant "${char}"`}
                aria-pressed={separateurs.has(i)}
                disabled={valide}
              />
              <span className="text-[var(--text-primary)]">{char}</span>
            </span>
          ))}
          {/* Séparateur à la fin */}
          <button
            onClick={() => toggleSeparateur(PHRASE.length)}
            className="inline-block w-3 h-7 rounded cursor-pointer focus:outline-none"
            disabled={valide}
            aria-label="Séparateur en fin de phrase"
          />
        </div>

        <p className="text-xs text-[var(--text-secondary)] font-mono mt-2">
          💡 Clique sur les barres verticales entre les caractères pour couper
        </p>
      </Panel>

      {/* Résultat en temps réel */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Tokens produits */}
        <Panel titre={`Tokens produits (${tokens.length})`} accentCouleur="cyan">
          <div className="flex flex-wrap gap-2 min-h-12">
            <AnimatePresence mode="popLayout">
              {tokens.map((token, i) => (
                <TokenCapsule
                  key={`${token.texte}-${i}`}
                  token={token}
                  afficherId
                  delai={i * 0.03}
                />
              ))}
            </AnimatePresence>
          </div>
        </Panel>

        {/* Vocabulaire unique */}
        <Panel titre={`Vocabulaire unique (${vocab.length} entrées)`} accentCouleur="purple">
          <div className="flex flex-wrap gap-1.5 min-h-12">
            <AnimatePresence>
              {vocab.map((mot, i) => (
                <motion.span
                  key={mot}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ delay: i * 0.04 }}
                  className="px-2 py-0.5 text-xs font-mono rounded border border-[var(--accent-purple)]/30 bg-[var(--accent-purple)]/10 text-[var(--accent-purple)]"
                >
                  {mot}
                </motion.span>
              ))}
            </AnimatePresence>
          </div>
        </Panel>
      </div>

      {/* Feedback après validation */}
      <AnimatePresence>
        {valide && score !== null && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            <Panel accentCouleur={score >= 75 ? "green" : "blue"} glow={score >= 75}>
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                  <p className="font-bold text-[var(--text-primary)] mb-1">
                    {score >= 75
                      ? "Bonne stratégie !"
                      : score >= 50
                      ? "Pas mal, mais tu peux affiner."
                      : "Trop fragmenté ou trop groupé — essaie un découpage plus équilibré."}
                  </p>
                  <p className="text-sm text-[var(--text-secondary)]">
                    {tokens.length} tokens · {vocab.length} mots dans le vocabulaire ·{" "}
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
          <Button onClick={handleValider} disabled={separateurs.size === 0}>
            Valider ma tokenization
          </Button>
        </div>
      )}
    </div>
  );
}
