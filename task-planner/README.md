# Task planner starter

The starting point for **How to localize a React Native app with react-native-localize and Localazy**. Follow the tutorial to turn this German task planner into an app that supports German, French, Polish and Arabic.

For the finished version, see [task-planner-localazy](../task-planner-localazy/).

## Requirements

- Node.js and npm. This example was checked with Node.js 26.13.0 and npm 11.20.0.
- Android Studio, a configured Android SDK and JDK, and an Android device or emulator. Follow [Expo’s Android environment setup](https://docs.expo.dev/get-started/set-up-your-environment/?platform=android&device=physical&mode=development-build&buildEnv=local) if needed.
- For local iOS builds, macOS and Xcode.

The starter uses Expo SDK 58, React Native 0.88.1 and TypeScript. Android is the verified platform; iOS behavior has not been tested.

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

After the first build, JavaScript-only changes need Metro rather than another native build. Run `npx expo start` from this directory and reopen the installed app. Rebuild after adding native dependencies or changing native configuration.

## Explore the starter

Add a task under **Arbeit**, then add another under **Persönlich**. Each task keeps its selected category.

Mark a task as complete and watch the remaining count and progress update. Try **Alle**, **Offen** and **Erledigt**, then delete a task to see its confirmation dialog.

Complete or reopen tasks to see **Aufgabe offen** change to **Aufgaben offen**. The **DE · Deutsch** badge is a static label at this stage.

## Follow the tutorial

The relevant starter files are listed below.

| File | What it contains |
| --- | --- |
| `App.tsx` | German interface text, task state, categories, filters, deletion messages and styles. |
| `index.ts` | The application entry point, which registers the root component. |
| `app.json` | Expo configuration, where you’ll declare supported native languages. |
| `package.json` | Dependencies and scripts. Localization packages are installed during the tutorial. |

During the tutorial, you’ll create resources in `src/i18n/locales`, configure i18next and react-native-localize, connect Localazy, and add saved language preferences and Arabic RTL support.

User-entered task titles stay in their original language. The tutorial localizes the interface.

## Check the code

Run the TypeScript check from this directory.

```sh
npx tsc --noEmit
```

## Build a standalone Android app

To build and install a release variant with its JavaScript bundle included, run the following with your device or emulator available.

```sh
npx expo run:android --variant release --device
```
