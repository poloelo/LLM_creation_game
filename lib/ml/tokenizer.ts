// Implémentation des algorithmes de tokenization pour LLM Quest
import type { Token, ResultatTokenization, StrategieTokenization, PaireBPE } from "@/types";

/** Attribue une couleur cyclique parmi 8 à chaque token selon son index de vocabulaire */
function couleurPourToken(indexVocab: number): number {
  return indexVocab % 8;
}

// ─── Tokenization caractère par caractère ────────────────────────────────────

export function tokeniserParCaractere(texte: string): ResultatTokenization {
  const vocab = new Map<string, number>();
  const tokens: Token[] = [];

  for (const char of texte) {
    if (!vocab.has(char)) vocab.set(char, vocab.size);
    tokens.push({
      id: vocab.get(char)!,
      texte: char,
      couleurIndex: couleurPourToken(vocab.get(char)!),
    });
  }

  return {
    tokens,
    vocabulaire: [...vocab.keys()],
    tailleVocab: vocab.size,
    longueurSequence: tokens.length,
  };
}

// ─── Tokenization par mot ─────────────────────────────────────────────────────

export function tokeniserParMot(texte: string): ResultatTokenization {
  // Sépare sur les espaces et la ponctuation, garde la ponctuation comme tokens
  const morceaux = texte.match(/[\w'àâäéèêëïîôùûüçæœ]+|[^\w\s]/gu) ?? [];
  const vocab = new Map<string, number>();
  const tokens: Token[] = [];

  for (const morceau of morceaux) {
    const motNormalise = morceau.toLowerCase();
    if (!vocab.has(motNormalise)) vocab.set(motNormalise, vocab.size);
    tokens.push({
      id: vocab.get(motNormalise)!,
      texte: morceau,
      couleurIndex: couleurPourToken(vocab.get(motNormalise)!),
    });
  }

  return {
    tokens,
    vocabulaire: [...vocab.keys()],
    tailleVocab: vocab.size,
    longueurSequence: tokens.length,
  };
}

// ─── Algorithme BPE (Byte Pair Encoding) réel ────────────────────────────────

/**
 * Prépare le vocabulaire BPE depuis un corpus.
 * Chaque mot est découpé en caractères séparés par des espaces + marqueur de fin </w>.
 */
function preparerVocabBPE(corpus: string[]): Map<string, number> {
  const vocab = new Map<string, number>();

  for (const mot of corpus) {
    const motNormalise = mot.toLowerCase().replace(/[^\w'àâäéèêëïîôùûüçæœ]/gu, "");
    if (!motNormalise) continue;
    // "bonjour" → "b o n j o u r </w>"
    const representation = motNormalise.split("").join(" ") + " </w>";
    vocab.set(representation, (vocab.get(representation) ?? 0) + 1);
  }

  return vocab;
}

/** Calcule les fréquences de toutes les paires de symboles dans le vocabulaire */
function calculerFrequencesPaires(vocab: Map<string, number>): Map<string, number> {
  const paires = new Map<string, number>();

  for (const [mot, freq] of vocab) {
    const symboles = mot.split(" ");
    for (let i = 0; i < symboles.length - 1; i++) {
      const paire = `${symboles[i]} ${symboles[i + 1]}`;
      paires.set(paire, (paires.get(paire) ?? 0) + freq);
    }
  }

  return paires;
}

/** Fusionne une paire dans tout le vocabulaire */
function fusionnerPaire(
  meilleurePaire: string,
  vocab: Map<string, number>
): Map<string, number> {
  const [a, b] = meilleurePaire.split(" ");
  const fusion = a + b;
  const nouveauVocab = new Map<string, number>();
  // Remplace "a b" par "ab" dans chaque entrée du vocabulaire
  const regex = new RegExp(`(?<![^ ])${a.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")} ${b.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![^ ])`, "g");

  for (const [mot, freq] of vocab) {
    nouveauVocab.set(mot.replace(regex, fusion), freq);
  }

  return nouveauVocab;
}

/** Lance N itérations de BPE et retourne l'historique des fusions */
export function entrainerBPE(
  corpus: string[],
  nbFusions: number
): { fusions: PaireBPE[]; vocabFinal: Map<string, number> } {
  let vocab = preparerVocabBPE(corpus);
  const fusions: PaireBPE[] = [];

  for (let i = 0; i < nbFusions; i++) {
    const paires = calculerFrequencesPaires(vocab);
    if (paires.size === 0) break;

    // Trouver la paire la plus fréquente
    let meilleureFreq = 0;
    let meilleurePaire = "";
    for (const [paire, freq] of paires) {
      if (freq > meilleureFreq) {
        meilleureFreq = freq;
        meilleurePaire = paire;
      }
    }

    const [a, b] = meilleurePaire.split(" ");
    fusions.push({
      paire: [a, b],
      frequence: meilleureFreq,
      represente: a + b,
    });

    vocab = fusionnerPaire(meilleurePaire, vocab);
  }

  return { fusions, vocabFinal: vocab };
}

/** Tokenise un texte avec un vocabulaire BPE appris */
export function tokeniserAvecBPE(
  texte: string,
  fusions: PaireBPE[]
): ResultatTokenization {
  const mots = texte.match(/[\w'àâäéèêëïîôùûüçæœ]+|[^\w\s]/gu) ?? [];
  const vocabGlobal = new Map<string, number>();
  const tousTokens: Token[] = [];

  for (const mot of mots) {
    // Décomposer le mot en caractères avec marqueur </w>
    let symboles = mot.split("").concat(["</w>"]);
    // Appliquer les fusions dans l'ordre
    for (const { paire } of fusions) {
      const [a, b] = paire;
      const nouveaux: string[] = [];
      let i = 0;
      while (i < symboles.length) {
        if (i < symboles.length - 1 && symboles[i] === a && symboles[i + 1] === b) {
          nouveaux.push(a + b);
          i += 2;
        } else {
          nouveaux.push(symboles[i]);
          i++;
        }
      }
      symboles = nouveaux;
    }

    // Supprimer le marqueur de fin et créer les tokens
    for (const symbole of symboles) {
      const token = symbole.replace("</w>", "");
      if (!token) continue;
      if (!vocabGlobal.has(token)) vocabGlobal.set(token, vocabGlobal.size);
      tousTokens.push({
        id: vocabGlobal.get(token)!,
        texte: token,
        couleurIndex: couleurPourToken(vocabGlobal.get(token)!),
      });
    }
  }

  return {
    tokens: tousTokens,
    vocabulaire: [...vocabGlobal.keys()],
    tailleVocab: vocabGlobal.size,
    longueurSequence: tousTokens.length,
  };
}

/** Retourne la tokenization pour une stratégie donnée */
export function tokeniser(
  texte: string,
  strategie: StrategieTokenization,
  fusionsBPE?: PaireBPE[]
): ResultatTokenization {
  switch (strategie) {
    case "caractere":
      return tokeniserParCaractere(texte);
    case "mot":
      return tokeniserParMot(texte);
    case "bpe": {
      if (fusionsBPE && fusionsBPE.length > 0) {
        return tokeniserAvecBPE(texte, fusionsBPE);
      }
      // BPE par défaut : entraîné sur un petit corpus français générique
      const corpusDefaut = texte.toLowerCase().split(/\s+/).filter(Boolean);
      const { fusions } = entrainerBPE(corpusDefaut, 10);
      return tokeniserAvecBPE(texte, fusions);
    }
  }
}

/** Calcule les top-N paires disponibles pour l'étape 3 (puzzle BPE) */
export function calculerTopPaires(
  corpus: string[],
  topN: number = 5
): PaireBPE[] {
  const vocab = preparerVocabBPE(corpus);
  const paires = calculerFrequencesPaires(vocab);

  return [...paires.entries()]
    .map(([paire, freq]) => {
      const [a, b] = paire.split(" ");
      return { paire: [a, b] as [string, string], frequence: freq, represente: a + b };
    })
    .sort((a, b) => b.frequence - a.frequence)
    .slice(0, topN);
}
