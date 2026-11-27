import { findBestLanguageTag } from "react-native-localize";

import { resolveLanguage } from "../src/i18n/resolveLanguage";
import { supportedLanguages } from "../src/i18n/resources";

jest.mock("react-native-localize", () => ({
  ...jest.requireActual("react-native-localize/mock"),
  findBestLanguageTag: jest.fn(),
}));

const mockFindBestLanguageTag = jest.mocked(findBestLanguageTag);

beforeEach(() => {
  mockFindBestLanguageTag.mockReset();
});

test.each([
  ["fr", false],
  ["pl", false],
  ["ar", true],
] as const)("accepts the supported match %s", (languageTag, isRTL) => {
  mockFindBestLanguageTag.mockReturnValue({
    languageTag,
    isRTL,
  });

  expect(resolveLanguage()).toBe(languageTag);
  expect(mockFindBestLanguageTag).toHaveBeenCalledWith([...supportedLanguages]);
});

test("falls back to German when no language matches", () => {
  mockFindBestLanguageTag.mockReturnValue(undefined);

  expect(resolveLanguage()).toBe("de");
});
