# Learn Expo Services

An independent study app for developers who want to take an Expo project from a local edit to a release. Read short illustrated lessons on iOS, Android, or the web. The lessons ship with the app, and each one links to the public Expo documentation for further reading.

## Where to start

| If you want to… | Read |
| --- | --- |
| Get an app running on your phone | [Foundations](src/content/topics/foundations.ts) and [Developer tools](src/content/topics/developer-tools.ts) |
| Create an installable build and test it | [Expo Build](src/content/topics/build.ts) and [Testing and devices](src/content/topics/testing-and-devices.ts) |
| Decide whether a change needs another build | [Expo Update](src/content/topics/update.ts), [Expo Fingerprint](src/content/topics/fingerprint.ts), and [Repack](src/content/topics/repack.ts) |
| Automate a release and choose its configuration | [Expo Workflows](src/content/topics/workflows.ts) and [Environment variables](src/content/topics/environment-variables.ts) |
| Deliver an app to testers or stores | [Expo Submit and stores](src/content/topics/submit-and-stores.ts) |
| Publish and operate a web or mobile project | [Expo Hosting](src/content/topics/hosting.ts), [Monitoring](src/content/topics/monitoring.ts), and [Advanced topics](src/content/topics/advanced.ts) |

## Run the app

Use Node.js 24 LTS or newer and npm. Install the dependencies, then open the web app locally.

```sh
npm ci
npm run web
```

For the native app, install the [local development tools](https://docs.expo.dev/get-started/set-up-your-environment/) for your platform. The project uses Expo SDK 59 and a development build with native modules. Pick one command for your device.

```sh
npm run android -- --device
npm run ios -- --device
```

Once installed, reconnect a development build with `npx expo start --dev-client`. Rebuild after changing native dependencies. The example app identifiers are for local use. Choose your own identifiers and configure your own Expo project before distributing a build.

## Ask about a lesson

Open **Ask AI** from a topic or lesson. Try “What happens if I add a native library?” The app searches the bundled text and passes excerpts to the system language model using [expo-ai](https://docs.expo.dev/versions/v59.0.0/sdk/ai/). Follow a source link to check the answer. Models can make mistakes.

The reader works without an AI model. Generation requires Apple Intelligence on a compatible Apple device, Gemini Nano through Android AICore on a supported Android device, or a desktop browser that implements the Prompt API. A model download may be needed. The app has no hosted AI backend and needs no API key.

## Check a change

```sh
npm run validate-content
npm run typecheck
npm run lint
npx expo-doctor@latest
```

Lesson files live in [src/content/topics](src/content/topics). Use the [content types](src/content/schema.ts), include an explanatory diagram or table, and cite a public Markdown page from [Expo’s documentation index](https://docs.expo.dev/llms.txt). Use fictional examples. Keep account details, signing files, and deployment settings out of examples and commits.

This community project is unaffiliated with Expo. See the [MIT license](LICENSE).
