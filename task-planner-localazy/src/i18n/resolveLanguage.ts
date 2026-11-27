import { findBestLanguageTag } from "react-native-localize";

import { supportedLanguages } from "./resources";

export const fallbackLanguage = "de";

export function resolveLanguage(): string {
  const match = findBestLanguageTag([...supportedLanguages]);

  return match?.languageTag ?? fallbackLanguage;
}
