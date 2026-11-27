# Localized task planner

The completed example for **How to localize a React Native app with react-native-localize and Localazy**. This version of **klar.** uses German source messages with French, Polish and Arabic translations.

To follow the tutorial from the beginning, use [task-planner](../task-planner/).

## Requirements

- Node.js and npm. This example was checked with Node.js 26.13.0 and npm 11.20.0.
- Android Studio, a configured Android SDK and JDK, and an Android device or emulator. Follow [Expo’s Android environment setup](https://docs.expo.dev/get-started/set-up-your-environment/?platform=android&device=physical&mode=development-build&buildEnv=local) if needed.
- For local iOS builds, macOS and Xcode.

The app uses Expo SDK 58, React Native 0.88.1 and TypeScript. Android is the verified platform; iOS behavior has not been tested.

Translations are included in the project. You can run the app without Localazy credentials.

## Run locally

From this directory, install the locked dependencies.

```sh
npm ci
```

Connect an Android device with USB debugging enabled, or start an emulator, then build and open the app.

```sh
npx expo run:android --device
```

The command compiles and installs the debug app and starts Metro. Keep Metro running while using the app.

For an iOS simulator on macOS, use the following command.

```sh
npx expo run:ios
```

After the first build, run `npx expo start` for JavaScript-only changes and reopen the installed app. Rebuild after adding native dependencies or changing native configuration. If you change supported locales in `app.json`, apply the config plugin with `npx expo prebuild --platform android` before rebuilding.

## Explore the localized app

Open the language selector and switch between German, French, Polish and Arabic. The greeting, categories, filters and confirmation messages follow the selected language. Arabic also changes the screen’s layout direction.

Choose French, fully close the app and reopen it to check that the choice is restored. Choose the system-language option to clear that override, then change the device’s language and return to the app. An explicit in-app choice takes precedence until you return to system mode.

Complete or reopen tasks to check the remaining-task label at different counts. Task titles stay exactly as entered when you change the interface language.

## Explore the implementation

| File | What it contains |
| --- | --- |
| `App.tsx` | Translation calls, the language selector, foreground refresh and RTL layout direction. |
| `src/i18n/index.ts` | Restores the language preference and initializes i18next before the interface renders. |
| `src/i18n/resolveLanguage.ts` | Matches device preferences to available languages, with German as the fallback. |
| `src/i18n/languagePreference.ts` | Stores an explicit choice with AsyncStorage or returns to system mode. |
| `src/i18n/resources.ts` | Registers the bundled translation files and supported language codes. |
| `src/i18n/locales/` | German source messages and French, Polish and Arabic translations. |
| `app.json` | Supported native languages declared through the react-native-localize config plugin. |
| `localazy.json` | Source upload, plural parsing and translation download configuration. |
| `__tests__/` | Tests for language resolution, plural forms and missing-message fallback. |

## Sync with Localazy

To use your own [Localazy project](https://localazy.com/), choose German as its source language and add French, Polish and Arabic. Copy its corresponding [read and write keys](https://localazy.com/docs/cli/authorization) into a new `localazy.keys.json` beside `package.json`.

```json
{
  "readKey": "<YOUR_READ_KEY>",
  "writeKey": "<YOUR_WRITE_KEY>"
}
```

This file is excluded from Git. Keep your actual keys out of committed files.

Preview the upload, then upload the German source messages.

```sh
npx localazy upload -s
npx localazy upload
```

Translate and review the messages in Localazy, then download them into `src/i18n/locales`.

```sh
npx localazy download -s
npx localazy download
```

The project-local CLI reads `localazy.json`. The `plural_postfix_us` option preserves i18next’s plural-key format, while `filter_untranslated` leaves missing target messages available for the app’s German fallback.

## Run the checks

```sh
npx tsc --noEmit
npm run test:ci
```

The two Jest suites contain 22 cases covering supported-language selection, German fallback and plural forms, including larger Polish and Arabic counts without creating extra tasks.

## Build a standalone Android app

To build and install a release variant with its JavaScript bundle included, run the following with your device or emulator available.

```sh
npx expo run:android --variant release --device
```
