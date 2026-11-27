import de from "./locales/de.json";
import fr from "./locales/fr.json";
import pl from "./locales/pl.json";
import ar from "./locales/ar.json";

export const resources = {
  de: { translation: de },
  fr: { translation: fr },
  pl: { translation: pl },
  ar: { translation: ar },
};

export const supportedLanguages = ["de", "fr", "pl", "ar"] as const;
