// === Types globaux LLM Quest ===

/** Identifiants des niveaux du jeu */
export type LevelId =
  | "tokenization"
  | "embeddings"
  | "attention"
  | "transformer"
  | "training"
  | "finetuning";

/** États possibles d'un niveau */
export type LevelStatus = "locked" | "unlocked" | "completed";

/** Données de progression pour un niveau */
export interface LevelProgress {
  status: LevelStatus;
  score: number;         // Score de 0 à 100
  completedAt?: string;  // ISO date si complété
  stepsCompleted: number[];
}

/** Progression globale du joueur */
export interface PlayerProgress {
  levels: Record<LevelId, LevelProgress>;
  totalScore: number;
  lastPlayedAt: string;
}

/** Métadonnées statiques d'un niveau (UI) */
export interface LevelMeta {
  id: LevelId;
  titre: string;
  description: string;
  concept: string;      // Concept ML enseigné
  icon: string;         // Emoji ou nom d'icône
  couleur: string;      // Classe CSS Tailwind pour la couleur d'accent
  ordre: number;
  totalSteps: number;
}

// === Types spécifiques au niveau Tokenization ===

/** Un token avec son ID et sa couleur d'affichage */
export interface Token {
  id: number;
  texte: string;
  couleurIndex: number; // 0-7, mappe sur les var(--token-N)
}

/** Résultat d'une tokenization */
export interface ResultatTokenization {
  tokens: Token[];
  vocabulaire: string[];
  tailleVocab: number;
  longueurSequence: number;
}

/** Stratégies de tokenization comparées */
export type StrategieTokenization = "caractere" | "mot" | "bpe";

/** Une paire BPE et sa fréquence */
export interface PaireBPE {
  paire: [string, string];
  frequence: number;
  represente: string; // La fusion résultante
}

/** État d'une étape du niveau Tokenization */
export interface EtatEtapeTokenization {
  etape: 1 | 2 | 3;
  complete: boolean;
  score: number;
}

// === Types pour le système i18n ===

/** Structure des traductions */
export interface Traductions {
  menu: {
    titre: string;
    sousTitre: string;
    progression: string;
    niveauxDebloques: string;
  };
  niveaux: Record<LevelId, { titre: string; description: string; concept: string }>;
  tokenization: {
    titre: string;
    etape1: {
      titre: string;
      instruction: string;
      boutonValider: string;
      labelVocab: string;
      labelTokens: string;
    };
    etape2: {
      titre: string;
      instruction: string;
      questions: Array<{ question: string; bonneReponse: StrategieTokenization; explication: string }>;
    };
    etape3: {
      titre: string;
      instruction: string;
      boutonFusionner: string;
      labelCorpus: string;
      labelFusions: string;
    };
  };
  commun: {
    suivant: string;
    precedent: string;
    valider: string;
    rejouer: string;
    score: string;
    verrou: string;
    etape: string;
    sur: string;
  };
}
