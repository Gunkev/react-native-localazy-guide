import AsyncStorage from "@react-native-async-storage/async-storage";

import { supportedLanguages } from "./resources";

import { resolveLanguage } from "./resolveLanguage";

const preferenceKey = "@klar/language";

export type LanguagePreference =
  | { mode: "system" }
  | { mode: "manual"; language: string };

function isSupportedLanguage(language: string): boolean {
  return supportedLanguages.some((supported) => supported === language);
}

export async function readLanguagePreference(): Promise<LanguagePreference> {
  try {
    const language = await AsyncStorage.getItem(preferenceKey);

    if (language !== null && isSupportedLanguage(language)) {
      return { mode: "manual", language };
    }
  } catch (error) {
    console.warn("Could not read the language preference", error);
  }

  return { mode: "system" };
}

export async function writeLanguagePreference(
  preference: LanguagePreference,
): Promise<void> {
  if (preference.mode === "system") {
    await AsyncStorage.removeItem(preferenceKey);
    return;
  }

  if (!isSupportedLanguage(preference.language)) {
    throw new Error("Cannot save an unsupported language");
  }

  await AsyncStorage.setItem(preferenceKey, preference.language);
}

export function getPreferenceLanguage(preference: LanguagePreference): string {
  return preference.mode === "manual" ? preference.language : resolveLanguage();
}
