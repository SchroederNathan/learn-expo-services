import type { Topic } from '@/content/schema';

export default {
  slug: 'build',
  title: 'Expo Build',
  symbol: 'hammer',
  summary: 'Create a working app for a device, a simulator or a store and diagnose failed builds.',
  lessons: [
    {
      slug: 'first-android-build',
      title: 'Build a development client',
      summary: 'Compile an Android app in the cloud and connect it to your local server.',
      minutes: 2,
      blocks: [
        {
          kind: 'paragraph',
          text: 'Start with an Expo project linked to your account and EAS CLI signed in. An Android development build is a convenient first test because you can install it on a phone without a store account.',
        },
        {
          kind: 'code',
          language: 'bash',
          title: 'From the project folder',
          code: 'npx expo install expo-dev-client\neas build:configure\neas build --platform android --profile development',
        },
        {
          kind: 'paragraph',
          text: 'Choose Android or both platforms during configuration. Check that `build.development` in `eas.json` sets `developmentClient` to `true`. Follow the build prompts to choose a package name and set up signing for a new app.',
        },
        {
          kind: 'sequence',
          title: 'Two different QR codes',
          actors: [
            { id: 'build', label: 'Expo Build' },
            { id: 'phone', label: 'Phone' },
            { id: 'dev', label: 'Dev server' },
          ],
          messages: [
            { from: 'phone', to: 'build', label: 'Scan install code' },
            { from: 'build', to: 'phone', label: 'Download APK', reply: true },
            { from: 'phone', to: 'dev', label: 'Scan project code' },
            { from: 'dev', to: 'phone', label: 'Load JavaScript', reply: true },
          ],
        },
        {
          kind: 'paragraph',
          text: 'Open the build details page when the job finishes. Tap **Install** and scan the code to install the APK. Next, run `npx expo start` on your computer and open the project from the installed client. Try changing a heading and saving it.',
        },
      ],
      sources: [
        { title: 'Set up Expo Build', url: 'https://docs.expo.dev/build/setup.md' },
        { title: 'Run an Android development build', url: 'https://docs.expo.dev/tutorial/eas/android-development-build.md' },
      ],
    },
    {
      slug: 'choose-a-profile',
      title: 'Choose a build profile',
      summary: 'Match the build to what someone will do after they install it.',
      minutes: 1,
      blocks: [
        {
          kind: 'paragraph',
          text: 'A designer wants to try the timer on a commute. A development client would need a source for the app code. Choose a **preview** build with the code bundled inside so the designer can open it away from your development server.',
        },
        {
          kind: 'tree',
          title: 'Default profiles in eas.json',
          root: {
            label: 'build',
            children: [
              { label: 'development', detail: 'Install a client with developer tools.' },
              { label: 'preview', detail: 'Share a standalone app for testing.' },
              { label: 'production', detail: 'Prepare a build for a store.' },
            ],
          },
        },
        {
          kind: 'code',
          language: 'bash',
          title: 'For an Android tester',
          code: 'eas build --platform android --profile preview',
        },
        {
          kind: 'callout',
          tone: 'tip',
          title: 'Read the settings',
          text: 'Profile names are customizable. Check that your preview profile uses `"distribution": "internal"` and leaves the development client off. Omitting `--profile` selects `production` if it exists.',
        },
      ],
      sources: [
        { title: 'Configure build profiles', url: 'https://docs.expo.dev/build/eas-json.md' },
        { title: 'Distribute test builds', url: 'https://docs.expo.dev/build/internal-distribution.md' },
      ],
    },
    {
      slug: 'apk-or-app-bundle',
      title: 'APK or Android App Bundle?',
      summary: 'Choose the Android file your tester or store can use.',
      minutes: 1,
      blocks: [
        {
          kind: 'paragraph',
          text: 'A successful Android build ends with a downloadable file. Before sending the link, look at the extension. A phone can open an APK directly. Google Play processes an Android App Bundle into packages for different devices.',
        },
        {
          kind: 'compare',
          title: 'Find the right file',
          columns: ['APK', 'App Bundle'],
          rows: [
            { label: 'Extension', cells: ['.apk', '.aab'] },
            { label: 'Destination', cells: ['Phone or emulator', 'Google Play'] },
            { label: 'Usual profile', cells: ['preview', 'production'] },
          ],
        },
        {
          kind: 'paragraph',
          text: 'If you already have a preview APK, open its install link on the phone. For a local Android Emulator, run the command below and select the matching build.',
        },
        { kind: 'code', language: 'bash', code: 'eas build:run -p android' },
        {
          kind: 'callout',
          tone: 'note',
          text: 'Only have an AAB? Create another build with internal distribution. For a custom Android profile, you can also set `android.buildType` to `apk`.',
        },
      ],
      sources: [
        { title: 'Build and install Android APKs', url: 'https://docs.expo.dev/build-reference/apk.md' },
      ],
    },
    {
      slug: 'ios-simulator-profile',
      title: 'Add an iOS Simulator profile',
      summary: 'Inherit development settings and keep the physical iPhone profile available.',
      minutes: 2,
      blocks: [
        {
          kind: 'paragraph',
          text: 'An iOS Simulator on a Mac needs a build compiled for the simulator. Add a profile alongside `development` under `build` in `eas.json`. Using `extends` keeps the shared developer settings in one place.',
        },
        {
          kind: 'code',
          language: 'json',
          title: 'Inside the build object',
          code: `{
  "sim": {
    "extends": "development",
    "ios": { "simulator": true }
  }
}`,
        },
        {
          kind: 'buildup',
          title: 'How the sim profile resolves',
          frames: [
            {
              caption: 'Start with the default development client and internal distribution.',
              diagram: {
                nodes: [{ id: 'base', label: 'development' }],
                edges: [],
              },
            },
            {
              caption: 'Apply the simulator setting only to the child profile.',
              diagram: {
                nodes: [
                  { id: 'base', label: 'development' },
                  { id: 'child', label: 'sim', detail: 'iOS Simulator enabled', tone: 'accent' },
                ],
                edges: [{ from: 'base', to: 'child' }],
              },
            },
            {
              caption: 'The simulator receives an app compiled for its own environment.',
              diagram: {
                nodes: [
                  { id: 'base', label: 'development' },
                  { id: 'child', label: 'sim', detail: 'iOS Simulator enabled', tone: 'accent' },
                  { id: 'output', label: 'Simulator .app', tone: 'success' },
                ],
                edges: [
                  { from: 'base', to: 'child' },
                  { from: 'child', to: 'output' },
                ],
              },
            },
          ],
        },
        { kind: 'code', language: 'bash', code: 'eas build --platform ios --profile sim' },
        {
          kind: 'paragraph',
          text: 'With the simulator set up on your Mac, accept the installation prompt when the build finishes. Start `npx expo start` and press `i`. For a physical iPhone, use the original device profile.',
        },
      ],
      sources: [
        { title: 'Create an iOS Simulator build', url: 'https://docs.expo.dev/tutorial/eas/ios-development-build-for-simulators.md' },
        { title: 'Share build settings', url: 'https://docs.expo.dev/build/eas-json.md' },
      ],
    },
    {
      slug: 'register-an-iphone',
      title: 'Add an iPhone to a preview',
      summary: 'Include a new device in the signing profile before sharing an install link.',
      minutes: 2,
      blocks: [
        {
          kind: 'paragraph',
          text: 'A preview installs on one iPhone but fails on another. With Apple’s **ad hoc** distribution, each build carries a provisioning profile that lists the devices allowed to install it. A link alone cannot add a new phone to that list.',
        },
        {
          kind: 'timeline',
          title: 'Prepare the next preview',
          events: [
            { label: 'Register', detail: 'Run `eas device:create`. Open the registration link on the new iPhone and follow the prompts.' },
            { label: 'Check', detail: 'Run `eas device:list` and confirm the device appears under the correct Apple team.' },
            { label: 'Sign', detail: 'Build interactively with internal distribution. Sign in to Apple and include the new phone when updating the profile.' },
            { label: 'Install', detail: 'Open the new build link on the iPhone.' },
          ],
        },
        {
          kind: 'code',
          language: 'bash',
          title: 'Build after registration',
          code: 'eas build --platform ios --profile preview',
        },
        {
          kind: 'callout',
          tone: 'tip',
          text: 'This flow requires Apple Developer Program membership. If the code is unchanged, `eas build:resign` can sign an existing build with the updated device list. Share the resulting file.',
        },
      ],
      sources: [
        { title: 'Ad hoc distribution on iOS', url: 'https://docs.expo.dev/build/internal-distribution.md' },
        { title: 'App credentials', url: 'https://docs.expo.dev/app-signing/app-credentials.md' },
      ],
    },
    {
      slug: 'manage-signing',
      title: 'Set up app signing',
      summary: 'Know when to generate credentials and when to reuse an existing set.',
      minutes: 2,
      blocks: [
        {
          kind: 'paragraph',
          text: 'Stores use a digital signature to check who signed an app and whether the file changed afterwards. On the first release build, EAS CLI can offer to generate and manage signing credentials. First check whether the app has shipped before.',
        },
        {
          kind: 'flow',
          title: 'Choose a signing setup',
          nodes: [
            { id: 'app', label: 'Check store history' },
            { id: 'fresh', label: 'New app', detail: 'Generate credentials' },
            { id: 'live', label: 'Existing app', detail: 'Check prior signing' },
            { id: 'check', label: 'Confirm the platform', detail: 'Review in EAS CLI', tone: 'accent' },
          ],
          edges: [
            { from: 'app', to: 'fresh' },
            { from: 'app', to: 'live' },
            { from: 'fresh', to: 'check' },
            { from: 'live', to: 'check' },
          ],
        },
        {
          kind: 'list',
          style: 'bullet',
          items: [
            '**Android** stores signing material in a keystore. For an existing Play app, use the upload key that Google expects.',
            '**iOS** uses a distribution certificate and a provisioning profile. Check the Apple team and app identifier before continuing.',
          ],
        },
        {
          kind: 'paragraph',
          text: 'Run `eas credentials` and select the platform to inspect the setup. Expo Build can reuse managed credentials on subsequent builds. Keep signing files out of source control.',
        },
      ],
      sources: [
        { title: 'Managed credentials', url: 'https://docs.expo.dev/app-signing/managed-credentials.md' },
        { title: 'App signing', url: 'https://docs.expo.dev/app-signing/app-credentials.md' },
        { title: 'Use existing credentials', url: 'https://docs.expo.dev/app-signing/existing-credentials.md' },
      ],
    },
    {
      slug: 'increment-build-numbers',
      title: 'Number a replacement build',
      summary: 'Keep a release name while giving each upload a fresh build number.',
      minutes: 2,
      blocks: [
        {
          kind: 'paragraph',
          text: 'You spot a typo after uploading version 2.1.0 for testing. You can keep that public version while giving the corrected file a higher build number. Android calls its counter `versionCode` and iOS calls it `buildNumber`.',
        },
        {
          kind: 'compare',
          title: 'Example release candidates',
          columns: ['First upload', 'Correction'],
          rows: [
            { label: 'Version', cells: ['2.1.0', '2.1.0'] },
            { label: 'Android', cells: ['38', '39'] },
            { label: 'iOS', cells: ['12', '13'] },
          ],
        },
        {
          kind: 'paragraph',
          text: 'For an app already in the stores, run `eas build:version:set` for each platform to initialize the remote counter with the last value used. Then merge these settings into `eas.json`.',
        },
        {
          kind: 'code',
          language: 'json',
          title: 'Let Expo Build increment the counters',
          code: `{
  "cli": { "appVersionSource": "remote" },
  "build": {
    "production": { "autoIncrement": true }
  }
}`,
        },
        {
          kind: 'callout',
          tone: 'tip',
          text: 'Check the resulting number on the build details page. Remote increments leave your local app config unchanged. Edit `version` separately when you want a new public release number.',
        },
      ],
      sources: [
        { title: 'Manage app versions', url: 'https://docs.expo.dev/build-reference/app-versions.md' },
      ],
    },
    {
      slug: 'find-the-first-error',
      title: 'Read a failed build log',
      summary: 'Trace a missing file back to the first error and check the upload.',
      minutes: 1,
      blocks: [
        {
          kind: 'paragraph',
          text: 'The timer runs locally but Expo Build reports a failed Android job. Open the build details page and expand the earliest failed phase. A later message that Gradle exited tells you the job stopped. The earlier lines can tell you why.',
        },
        {
          kind: 'timeline',
          title: 'An example log in order',
          events: [
            { label: 'A dependency warns', detail: 'A tool writes a warning to `stderr` and continues.' },
            { label: 'Metro stops', detail: 'The bundler cannot find `./sounds/Bell.mp3`.' },
            { label: 'Gradle exits', detail: 'The build reports an unsuccessful exit code.' },
          ],
        },
        {
          kind: 'list',
          style: 'number',
          items: [
            'Compare the import with the actual filename. A file named `bell.mp3` can work locally and fail on a case-sensitive build machine.',
            'Check whether an ignore rule excludes the sound from the upload. Include just the required asset.',
            'Retry with the same platform and profile. Confirm the bundling phase completes.',
          ],
        },
        {
          kind: 'callout',
          tone: 'note',
          text: 'For a native dependency failure, run `npx expo-doctor` and review packages added since the last successful build.',
        },
      ],
      sources: [
        { title: 'Troubleshoot build errors', url: 'https://docs.expo.dev/build-reference/troubleshooting.md' },
      ],
    },
  ],
} satisfies Topic;
