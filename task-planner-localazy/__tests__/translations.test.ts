import { createInstance } from "i18next";

import { resources } from "../src/i18n/resources";

const pluralCases = [
  ["de", 0, "other"],
  ["de", 1, "one"],
  ["de", 2, "other"],
  ["fr", 0, "one"],
  ["fr", 1, "one"],
  ["fr", 2, "other"],
  ["pl", 1, "one"],
  ["pl", 2, "few"],
  ["pl", 5, "many"],
  ["pl", 12, "many"],
  ["pl", 22, "few"],
  ["ar", 0, "zero"],
  ["ar", 1, "one"],
  ["ar", 2, "two"],
  ["ar", 3, "few"],
  ["ar", 11, "many"],
  ["ar", 100, "other"],
] as const;

test.each(pluralCases)(
  "%s with count %s selects %s",
  async (language, count, category) => {
    const instance = createInstance();

    await instance.init({
      resources,
      lng: language,
      fallbackLng: false,
    });

    const key = `tasks.remaining_${category}`;
    const message = instance.getResource(language, "translation", key);

    expect(typeof message).toBe("string");

    if (typeof message !== "string") {
      throw new Error(`Missing plural resource: ${language}.${key}`);
    }
    expect(message.trim().length).toBeGreaterThan(0);

    const result = instance.t("tasks.remaining", {
      count,
      returnDetails: true,
    });

    expect(result.exactUsedKey).toBe(key);
    expect(result.usedLng).toBe(language);
    expect(result.res).toBe(message);
  },
);

test("uses German when a French message is missing", async () => {
  const instance = createInstance();

  await instance.init({
    resources: {
      de: {
        translation: {
          subtitle: resources.de.translation.subtitle,
        },
      },
      fr: {
        translation: {},
      },
    },
    lng: "fr",
    fallbackLng: "de",
  });

  const result = instance.t("subtitle", {
    returnDetails: true,
  });

  expect(result.res).toBe(resources.de.translation.subtitle);
  expect(result.usedLng).toBe("de");
});
