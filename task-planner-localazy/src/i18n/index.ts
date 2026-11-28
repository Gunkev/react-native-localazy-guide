import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import "intl-pluralrules";

import { readLanguagePreference } from "./languagePreference";
import { resources, supportedLanguages } from "./resources";
import { fallbackLanguage, resolveLanguage } from "./resolveLanguage";

async function initializeI18n() {
  const preference = await readLanguagePreference();

  const language =
    preference.mode === "manual" ? preference.language : resolveLanguage();

  await i18n.use(initReactI18next).init({
    resources,
    supportedLngs: [...supportedLanguages],
    lng: language,
    fallbackLng: fallbackLanguage,
    interpolation: {
      escapeValue: false,
    },
  });
}

export const i18nReady = initializeI18n();

export default i18n;
