import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "LLM Quest — Construis ton propre modèle de langage",
  description:
    "Jeu pédagogique interactif pour comprendre comment fonctionne un Large Language Model, étape par étape.",
  keywords: ["LLM", "machine learning", "tokenization", "transformer", "pédagogie"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="fr"
      className={`${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[var(--bg-deep)] text-[var(--text-primary)]">
        {children}
      </body>
    </html>
  );
}
