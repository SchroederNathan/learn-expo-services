import type { Topic } from '@/content/schema';

export default {
  slug: 'developer-tools',
  title: 'Developer tools',
  symbol: 'wrench.and.screwdriver',
  summary: 'Check a project, debug a running app, and inspect what goes into an update.',
  lessons: [
    {
      slug: 'check-the-project',
      title: 'Check the project before a build',
      summary: 'Use Expo Doctor to identify a problem and Expo CLI to check package versions.',
      minutes: 2,
      blocks: [
        {
          kind: 'paragraph',
          text: 'After an SDK upgrade, one package still targets the old version. Running **Expo Doctor** from the project root can catch that mismatch before you spend time on another cloud build.',
        },
        {
          kind: 'code',
          language: 'bash',
          title: 'Start with a project check',
          code: 'npx expo-doctor',
        },
        {
          kind: 'flow',
          title: 'Follow the finding',
          nodes: [
            { id: 'check', label: 'Read the failed check', tone: 'accent' },
            { id: 'config', label: 'App config', detail: 'Inspect the field that Doctor names.' },
            { id: 'version', label: 'Package version', detail: 'Compare it with the SDK recommendation.' },
            { id: 'verify', label: 'Fix and rerun Doctor', tone: 'success' },
          ],
          edges: [
            { from: 'check', to: 'config' },
            { from: 'check', to: 'version' },
            { from: 'config', to: 'verify' },
            { from: 'version', to: 'verify' },
          ],
        },
        {
          kind: 'paragraph',
          text: 'For a version warning about `expo-image`, try the command below. Locally, Expo CLI can prompt you to install a compatible version. Review the suggested change and inspect the package and lockfile changes afterward.',
        },
        {
          kind: 'code',
          language: 'bash',
          code: 'npx expo install expo-image --check',
        },
        {
          kind: 'callout',
          tone: 'tip',
          title: 'Catch the next mismatch in CI',
          text: 'Use `npx expo install --check` to check all packages. In continuous integration the command exits with a failing status when versions need attention.',
        },
      ],
      sources: [
        { title: 'Expo Doctor and development tools', url: 'https://docs.expo.dev/develop/tools.md' },
        { title: 'Version validation with Expo CLI', url: 'https://docs.expo.dev/more/expo-cli.md' },
      ],
    },
    {
      slug: 'connect-a-development-build',
      title: 'Connect a development build',
      summary: 'Open the right app from the terminal and decide when it needs rebuilding.',
      minutes: 2,
      blocks: [
        {
          kind: 'paragraph',
          text: 'A development build contains your project’s native code. During development, Metro supplies the JavaScript. That split explains why editing a label is quick and adding a native module takes a new build.',
        },
        {
          kind: 'code',
          language: 'bash',
          title: 'With your development build installed',
          code: 'npx expo start --dev-client',
        },
        {
          kind: 'list',
          style: 'number',
          items: [
            'Press `A` for an Android Emulator or `I` for an iOS Simulator. On a phone, scan the terminal’s QR code.',
            'If the launcher appears, select the project’s running server. Change one visible label and save the file.',
            'If you started Expo CLI without the flag and Expo Go opens, press `S` in the terminal to switch the target. Launch again.',
          ],
        },
        {
          kind: 'compare',
          title: 'Can this build run the change?',
          columns: ['What changed', 'Next step'],
          rows: [
            { label: 'New label', cells: ['JavaScript', 'Save the file'] },
            { label: 'New tile color', cells: ['Style value', 'Save the file'] },
            { label: 'New native library', cells: ['Native code', 'Rebuild and install'] },
          ],
        },
        {
          kind: 'callout',
          tone: 'note',
          text: 'If JavaScript reports a missing native module, check whether the installed build predates the library. Restarting Metro alone cannot add native code to it.',
        },
      ],
      sources: [
        { title: 'Use a development build', url: 'https://docs.expo.dev/develop/development-builds/use-development-builds.md' },
        { title: 'Choose an Expo CLI launch target', url: 'https://docs.expo.dev/more/expo-cli.md' },
      ],
    },
    {
      slug: 'debug-a-stale-counter',
      title: 'Find a stale value in DevTools',
      summary: 'Trace one tap from an event handler to the value displayed on screen.',
      minutes: 2,
      blocks: [
        {
          kind: 'paragraph',
          text: 'A tile moves, but the counter still says zero. To find where the value stops changing, run the app with Hermes and press `J` in the Expo terminal to open **React Native DevTools**.',
        },
        {
          kind: 'timeline',
          title: 'Follow a single move',
          events: [
            { label: 'Before the tap', detail: 'In Sources, click the line number where the tap handler calculates the next count.' },
            { label: 'While paused', detail: 'Tap a tile. Inspect the current count and evaluate the next value in Console while the handler is in scope.' },
            { label: 'After resuming', detail: 'Open Components and inspect the count passed to the counter component.' },
          ],
        },
        {
          kind: 'code',
          language: 'tsx',
          title: 'A counter inside a parent component',
          code: 'return <MoveCounter count={0} />',
        },
        {
          kind: 'paragraph',
          text: 'Suppose the handler calculates one and the parent state updates, yet the counter receives zero. The literal `0` in this example explains why. Pass the current state as `count={moves}`, then repeat the same tap.',
        },
        {
          kind: 'callout',
          tone: 'tip',
          text: 'Remove the breakpoint before you check responsiveness. Pausing JavaScript changes the timing of the interaction.',
        },
      ],
      sources: [
        { title: 'Debugging with React Native DevTools', url: 'https://docs.expo.dev/debugging/tools.md' },
      ],
    },
    {
      slug: 'trace-a-bundle-import',
      title: 'Trace a large bundle import',
      summary: 'Use Expo Atlas to find which import pulled a library into a production bundle.',
      minutes: 2,
      blocks: [
        {
          kind: 'paragraph',
          text: 'An update that adds just one badge makes the JavaScript bundle grow. **Expo Atlas** shows which modules Metro included and how they connect. Start with a production export for the affected platform.',
        },
        {
          kind: 'code',
          language: 'bash',
          title: 'Inspect an Android export',
          code: 'EXPO_ATLAS=true npx expo export --platform android\nnpx expo-atlas .expo/atlas.jsonl',
        },
        {
          kind: 'tree',
          title: 'An example import path',
          root: {
            label: 'Results screen',
            children: [
              {
                label: 'Badge component',
                children: [
                  { label: 'Badge catalog', detail: 'The catalog imports every badge design, even though this screen only displays one.' },
                ],
              },
            ],
          },
        },
        {
          kind: 'list',
          style: 'number',
          items: [
            'Find a large module in the graph. On a Mac, hold Command and click the node to open its details.',
            'Follow the importing modules back to the screen. Look for an import that brings in more than the screen needs.',
            'Try importing just the chosen design if the library supports it. Repeat the same export and compare the graph and total size.',
          ],
        },
        {
          kind: 'callout',
          tone: 'warning',
          text: 'The Atlas file includes source code and inlined `EXPO_PUBLIC_` values. Give it the same access controls as the project source.',
        },
      ],
      sources: [
        { title: 'Analyze JavaScript bundles with Expo Atlas', url: 'https://docs.expo.dev/guides/analyzing-bundles.md' },
      ],
    },
    {
      slug: 'preview-with-orbit',
      title: 'Preview an update with Orbit',
      summary: 'Open a published update on a compatible device from the Expo dashboard.',
      minutes: 1,
      blocks: [
        {
          kind: 'paragraph',
          text: 'You want to check yesterday’s published update even though your local files have changed. **Expo Orbit** can open that update directly from the dashboard. Install the desktop app and sign in through Settings.',
        },
        {
          kind: 'list',
          style: 'number',
          items: [
            'Open **Updates** in the project dashboard. Select the update you want and choose **Preview**.',
            'Under **Open with Orbit**, select the platform. Use an Android phone or emulator, or an iOS Simulator. This update preview excludes physical iOS devices.',
          ],
        },
        {
          kind: 'flow',
          title: 'How Orbit opens an update',
          nodes: [
            { id: 'update', label: 'Published update' },
            { id: 'match', label: 'Check development builds', detail: 'Orbit matches platform and runtime version.' },
            { id: 'found', label: 'Match found', detail: 'Orbit installs the build and opens the update.', tone: 'success' },
            { id: 'missing', label: 'No match', detail: 'Orbit asks how to proceed.', tone: 'warning' },
          ],
          edges: [
            { from: 'update', to: 'match' },
            { from: 'match', to: 'found' },
            { from: 'match', to: 'missing' },
          ],
        },
        {
          kind: 'callout',
          tone: 'tip',
          text: 'Already have a compatible development build installed locally? Choose **Launch with deep link** in the prompt, then verify a change unique to that update.',
        },
      ],
      sources: [
        { title: 'Launch an update with Expo Orbit', url: 'https://docs.expo.dev/review/with-orbit.md' },
      ],
    },
  ],
} satisfies Topic;
