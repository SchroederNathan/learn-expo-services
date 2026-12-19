import type { Topic } from '@/content/schema';

export default {
  slug: 'foundations',
  title: 'Foundations',
  symbol: 'square.stack.3d.up',
  summary: 'Run a project, connect it to Expo Services and decide how to deliver a change.',
  lessons: [
    {
      slug: 'choose-a-service',
      title: 'From an edit to an install',
      summary: 'Follow a timer app from your editor to a phone.',
      minutes: 1,
      blocks: [
        {
          kind: 'paragraph',
          text: 'You can try a new timer screen on your phone while your laptop runs a development server. To let someone try it on a train with your laptop closed, give them an app they can install and run on its own.',
        },
        {
          kind: 'timeline',
          title: 'The first store release',
          events: [
            { label: 'Develop', detail: 'Use Expo CLI to run the app and adjust the countdown.' },
            { label: 'Build', detail: 'Expo Build compiles your project into a file for each platform.' },
            { label: 'Submit', detail: 'Expo Submit uploads a store build to Apple or Google.' },
            { label: 'Release', detail: 'Finish the listing and review steps in the store console.' },
          ],
        },
        {
          kind: 'paragraph',
          text: 'For a quick test before the store release, stop after **Build**. Choose internal distribution when you create the build so you can share an install link with eligible devices.',
        },
        {
          kind: 'callout',
          tone: 'note',
          title: 'Why the commands say eas',
          text: 'Expo Services used to be called EAS. The command is still `eas` and the configuration file is still `eas.json`. For example, `eas build` starts Expo Build.',
        },
      ],
      sources: [
        { title: 'Expo tools and services', url: 'https://docs.expo.dev/core-concepts.md' },
        { title: 'Expo service names', url: 'https://docs.expo.dev/eas-to-expo.md' },
        { title: 'Internal distribution', url: 'https://docs.expo.dev/build/internal-distribution.md' },
      ],
    },
    {
      slug: 'first-refresh',
      title: 'See your first edit on a phone',
      summary: 'Start a development server and check that saving a file updates the screen.',
      minutes: 2,
      blocks: [
        {
          kind: 'paragraph',
          text: 'Start with a computer running a current LTS version of Node.js and a phone with Expo Go. Create a project with the default template, or run just the last command inside an existing Expo Go project.',
        },
        {
          kind: 'code',
          language: 'bash',
          title: 'Start a timer project',
          code: 'npx create-expo-app@latest timer\ncd timer\nnpx expo start',
        },
        {
          kind: 'sequence',
          title: 'What the QR code does',
          actors: [
            { id: 'app', label: 'Expo Go' },
            { id: 'server', label: 'Dev server' },
          ],
          messages: [
            { from: 'app', to: 'server', label: 'Open the scanned address' },
            { from: 'server', to: 'app', label: 'Send the app code', reply: true },
            { from: 'server', to: 'app', label: 'Send edits on save' },
          ],
        },
        {
          kind: 'list',
          style: 'number',
          items: [
            'Connect both devices to the same Wi-Fi network. On a physical iPhone, sign in to Expo Go and run `npx expo login` with the same account on your computer.',
            'Scan the QR code in the terminal. Wait for the first screen to load.',
            'Replace a visible heading in `src/app/index.tsx` with **Timer** and save. Fast Refresh should show your edit.',
          ],
        },
        {
          kind: 'callout',
          tone: 'tip',
          text: 'Some guest networks block connections between devices. Try `npx expo start --tunnel` and scan the new code if the first connection fails.',
        },
      ],
      sources: [
        { title: 'Create a project', url: 'https://docs.expo.dev/get-started/create-a-project.md' },
        { title: 'Start developing', url: 'https://docs.expo.dev/get-started/start-developing.md' },
      ],
    },
    {
      slug: 'choose-a-client',
      title: 'When to switch from Expo Go',
      summary: 'Check which native features your app needs before you pick a development client.',
      minutes: 1,
      blocks: [
        {
          kind: 'paragraph',
          text: 'A timer made of text and buttons runs in Expo Go. Suppose you add a library with native code that Expo Go lacks. Your JavaScript can import that library, but the phone still needs an installed app containing its native code.',
        },
        {
          kind: 'compare',
          title: 'Two ways to open the dev server',
          columns: ['Expo Go', 'Development build'],
          rows: [
            { label: 'Install', cells: ['From a store', 'Build it yourself'] },
            { label: 'Native code', cells: ['Fixed set', 'Your selection'] },
            { label: 'App icon', cells: ['Expo Go', 'Your icon'] },
          ],
        },
        {
          kind: 'paragraph',
          text: 'Check the library documentation for Expo Go support. For a custom client, install `expo-dev-client` in your project, then create and install a development build with the new library included.',
        },
        { kind: 'code', language: 'bash', code: 'npx expo install expo-dev-client' },
        {
          kind: 'callout',
          tone: 'tip',
          text: 'Reuse that development build while editing the timer layout. Rebuild it when you add another native module.',
        },
      ],
      sources: [
        { title: 'Introduction to development builds', url: 'https://docs.expo.dev/develop/development-builds/introduction.md' },
      ],
    },
    {
      slug: 'link-a-project',
      title: 'Link your project to Expo',
      summary: 'Check the active account and the cloud project before you start a build.',
      minutes: 2,
      blocks: [
        {
          kind: 'paragraph',
          text: 'Expo CLI runs your app locally. EAS CLI connects your project to Expo Services. From the folder containing `package.json`, sign in with your Expo account and check the result.',
        },
        {
          kind: 'code',
          language: 'bash',
          code: 'npx eas-cli@latest login\nnpx eas-cli@latest whoami',
        },
        {
          kind: 'flow',
          title: 'Connect the right project',
          nodes: [
            { id: 'account', label: 'Check the account' },
            { id: 'new', label: 'Create a project', detail: 'First setup' },
            { id: 'link', label: 'Link an existing one', detail: 'Already on Expo' },
            { id: 'verify', label: 'Verify the owner and name', tone: 'success' },
          ],
          edges: [
            { from: 'account', to: 'new' },
            { from: 'account', to: 'link' },
            { from: 'new', to: 'verify' },
            { from: 'link', to: 'verify' },
          ],
        },
        {
          kind: 'paragraph',
          text: 'For an unlinked app, run `init` and follow the prompts. If a teammate already linked the checkout, skip straight to `project:info`. Compare the owner and project name with the Expo dashboard.',
        },
        {
          kind: 'code',
          language: 'bash',
          code: 'npx eas-cli@latest init\nnpx eas-cli@latest project:info',
        },
        {
          kind: 'callout',
          tone: 'note',
          text: 'These lessons use `eas` as shorthand for the installed EAS CLI. You can replace it with `npx eas-cli@latest` in any command.',
        },
      ],
      sources: [
        { title: 'Connect a project to Expo Services', url: 'https://docs.expo.dev/tutorial/eas/configure-development-build.md' },
        { title: 'EAS CLI commands', url: 'https://docs.expo.dev/eas/cli.md' },
      ],
    },
    {
      slug: 'read-the-config',
      title: 'Which file controls what?',
      summary: 'Find the app name, installed packages and build settings in a project.',
      minutes: 1,
      blocks: [
        {
          kind: 'paragraph',
          text: 'The timer needs a different name under its icon and a build for testing. Those changes belong in separate files. Start by deciding whether the setting describes the app or the job you want Expo to run.',
        },
        {
          kind: 'tree',
          title: 'A configured Expo project',
          root: {
            label: 'timer',
            children: [
              { label: 'package.json', detail: 'Libraries and scripts' },
              { label: 'app.json', detail: 'App name, icon and platform settings' },
              { label: 'eas.json', detail: 'Build profiles and submission settings' },
            ],
          },
        },
        {
          kind: 'paragraph',
          text: 'Change `expo.name` in `app.json` to **Interval Timer**. A project with `app.config.js` or `app.config.ts` can also compute this value. Check the final public configuration before building.',
        },
        { kind: 'code', language: 'bash', code: 'npx expo config --type public' },
        {
          kind: 'callout',
          tone: 'tip',
          text: 'Look for the resolved `name`. Changing the installed app label requires a new build. For the test build, choose a preview profile in `eas.json`.',
        },
      ],
      sources: [
        { title: 'Configure an app', url: 'https://docs.expo.dev/workflow/configuration.md' },
        { title: 'Build profiles', url: 'https://docs.expo.dev/build/eas-json.md' },
      ],
    },
    {
      slug: 'native-projects',
      title: 'Where do the native files come from?',
      summary: 'Trace how Prebuild turns app settings into Android and iOS projects.',
      minutes: 1,
      blocks: [
        {
          kind: 'paragraph',
          text: 'A new Expo project can build for both platforms even when you see no `android` or `ios` folders. Expo Build checks the uploaded project and runs Prebuild to generate missing native projects before compiling.',
        },
        {
          kind: 'flow',
          title: 'Continuous Native Generation',
          nodes: [
            { id: 'config', label: 'App config' },
            { id: 'plugins', label: 'Config plugins' },
            { id: 'generate', label: 'Prebuild', tone: 'accent' },
            { id: 'android', label: 'Android project' },
            { id: 'ios', label: 'iOS project' },
          ],
          edges: [
            { from: 'config', to: 'generate' },
            { from: 'plugins', to: 'generate' },
            { from: 'generate', to: 'android' },
            { from: 'generate', to: 'ios' },
          ],
        },
        {
          kind: 'paragraph',
          text: 'For a new timer icon, change the icon path in app config and include the image in the upload. For a native setting a library needs, use its config plugin so the change survives regeneration.',
        },
        {
          kind: 'callout',
          tone: 'warning',
          title: 'Check the upload',
          text: 'When the native projects are already present, Expo Build uses them directly. If a new icon never appears, check whether the upload still contains an older generated project.',
        },
      ],
      sources: [
        { title: 'Continuous Native Generation', url: 'https://docs.expo.dev/workflow/continuous-native-generation.md' },
      ],
    },
    {
      slug: 'build-or-update',
      title: 'Does this change need a new build?',
      summary: 'Use the installed app’s native capabilities to choose a release path.',
      minutes: 1,
      blocks: [
        {
          kind: 'paragraph',
          text: 'The timer shows 60 seconds where it should show one minute. You fix the formatting in JavaScript. Can you send that fix to phones that already have the app? First check whether those builds have Expo Update configured.',
        },
        {
          kind: 'compare',
          title: 'Two changes to the same timer',
          columns: ['Fix the clock', 'Add a native alarm'],
          rows: [
            { label: 'Change', cells: ['JavaScript only', 'New native code'] },
            { label: 'Installed support', cells: ['Already present', 'Missing'] },
            { label: 'Delivery', cells: ['Compatible update', 'New build'] },
          ],
        },
        {
          kind: 'paragraph',
          text: 'A **runtime version** identifies the native capabilities an update expects. The clock fix can use Expo Update if it targets the installed build’s platform and runtime through the right channel.',
        },
        {
          kind: 'callout',
          tone: 'warning',
          text: 'For the alarm, create a build with the new module and a distinct runtime version. Reusing the old version could send code to a phone that lacks the alarm module.',
        },
      ],
      sources: [
        { title: 'Runtime compatibility', url: 'https://docs.expo.dev/eas-update/runtime-versions.md' },
        { title: 'Develop an app with Expo', url: 'https://docs.expo.dev/workflow/overview.md' },
      ],
    },
  ],
} satisfies Topic;
