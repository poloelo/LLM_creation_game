// Système i18n minimal — remplacer par next-intl si besoin de SSR
import type { Traductions } from "@/types";
import fr from "@/i18n/fr.json";

const locales: Record<string, Traductions> = { fr: fr as Traductions };

let localeActive = "fr";

export function setLocale(locale: string) {
  if (locales[locale]) localeActive = locale;
}

export function t(): Traductions {
  return locales[localeActive];
}
