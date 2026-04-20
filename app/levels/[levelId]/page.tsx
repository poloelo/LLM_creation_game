// Route dynamique — charge le bon composant selon le niveau demandé
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import NiveauTokenization from "@/components/levels/tokenization";
import type { LevelId } from "@/types";

interface Props {
  params: Promise<{ levelId: string }>;
}

// Nécessaire pour l'export statique : déclarer tous les chemins générés
export function generateStaticParams() {
  const niveaux: LevelId[] = [
    "tokenization",
    "embeddings",
    "attention",
    "transformer",
    "training",
    "finetuning",
  ];
  return niveaux.map((id) => ({ levelId: id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { levelId } = await params;
  const titres: Record<string, string> = {
    tokenization: "Tokenization — LLM Quest",
    embeddings:   "Embeddings — LLM Quest",
    attention:    "Attention — LLM Quest",
    transformer:  "Transformer Block — LLM Quest",
    training:     "Training Loop — LLM Quest",
    finetuning:   "Fine-tuning & RLHF — LLM Quest",
  };
  return { title: titres[levelId] ?? "LLM Quest" };
}

export default async function PageNiveau({ params }: Props) {
  const { levelId } = await params;

  switch (levelId as LevelId) {
    case "tokenization":
      return <NiveauTokenization />;

    // Niveaux à venir — placeholder pour l'instant
    case "embeddings":
    case "attention":
    case "transformer":
    case "training":
    case "finetuning":
      return (
        <div className="min-h-screen flex flex-col items-center justify-center p-8 text-center">
          <span className="text-5xl mb-6">🚧</span>
          <h1 className="text-2xl font-bold text-[var(--text-primary)] mb-3">
            Niveau en construction
          </h1>
          <p className="text-[var(--text-secondary)] max-w-sm mb-8">
            Ce niveau sera disponible prochainement. Commence par le niveau
            Tokenization pour débloquer la suite !
          </p>
          <a
            href="/"
            className="px-6 py-2.5 rounded-lg bg-[var(--accent-green)] text-[var(--bg-deep)] font-bold text-sm hover:brightness-110 transition-all"
          >
            ← Retour au menu
          </a>
        </div>
      );

    default:
      notFound();
  }
}
