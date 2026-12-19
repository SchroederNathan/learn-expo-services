import type { Topic } from '@/content/schema';

export default {
  slug: 'testing-and-devices',
  title: 'Testing and devices',
  symbol: 'iphone',
  summary: 'Pick a device, run a build on Expo Simulators, and turn a manual check into a test.',
  lessons: [
    {
      slug: 'choose-a-device',
      title: 'Which device can answer the question?',
      summary: 'Match each check to a local simulator, a remote session, or a phone.',
      minutes: 1,
      blocks: [
        {
          kind: 'paragraph',
          text: 'Imagine a puzzle app that turns a photo into tiles. You can check how the grid fits a small screen with a sample image. To find out how quickly the camera captures a photo, you need the camera itself.',
        },
        {
          kind: 'compare',
          title: 'Three checks before release',
          columns: ['Where to test', 'Why'],
          rows: [
            { label: 'Grid spacing', cells: ['Local simulator', 'Quick edits'] },
            { label: 'iOS from Linux', cells: ['Expo Simulators', 'Remote Mac'] },
            { label: 'Camera delay', cells: ['Physical phone', 'Real hardware'] },
          ],
        },
        {
          kind: 'paragraph',
          text: '**Expo Simulators** runs an Android Emulator or iOS Simulator remotely. A browser preview lets you operate it and share the same screen with a reviewer. Starting a session can take time in a queue and counts toward account usage.',
        },
        {
          kind: 'callout',
          tone: 'tip',
          title: 'Try the same puzzle twice',
          text: 'Load a fixed image to check layout on a simulator. Then take a new photo on a phone and check the delay between the shutter and the first playable tile.',
        },
      ],
      sources: [
        { title: 'Compare testing devices', url: 'https://docs.expo.dev/eas/simulators/how-it-works/devices-compared.md' },
      ],
    },
    {
      slug: 'prepare-a-simulator-build',
      title: 'Build for the right target',
      summary: 'Choose an installable file before starting a remote device.',
      minutes: 2,
      blocks: [
        {
          kind: 'paragraph',
          text: 'A successful store build can fail to install on a simulator. Check the output of your Expo Build profile first. A remote device accepts the same kinds of builds as its local counterpart.',
        },
        {
          kind: 'tree',
          title: 'Files for a remote test',
          root: {
            label: 'Test build',
            children: [
              { label: 'Android Emulator', detail: 'Install an APK. An app bundle (`.aab`) needs a distribution step.' },
              { label: 'iOS Simulator', detail: 'Compile a simulator app. An `.ipa` targets physical devices.' },
            ],
          },
        },
        {
          kind: 'code',
          language: 'json',
          title: 'A test profile in eas.json',
          code: `{
  "build": {
    "grid-test": {
      "android": { "buildType": "apk" },
      "ios": { "simulator": true }
    }
  }
}`,
        },
        {
          kind: 'paragraph',
          text: 'Merge the profile into your existing `build` object. For an iOS check, run the command below in the linked project and wait for Expo Build to finish.',
        },
        {
          kind: 'code',
          language: 'bash',
          code: 'npx eas-cli@latest build --platform ios --profile grid-test',
        },
        {
          kind: 'callout',
          tone: 'tip',
          title: 'Save the build ID',
          text: 'Use `--build-id` when starting the remote session to install this exact build. Finish building first so the remote device spends fewer minutes waiting.',
        },
      ],
      sources: [
        { title: 'Install an app on Expo Simulators', url: 'https://docs.expo.dev/eas/simulators/how-to/install-your-app.md' },
      ],
    },
    {
      slug: 'review-a-live-build',
      title: 'Run a live review',
      summary: 'Start a private browser preview and put a time limit on the session.',
      minutes: 2,
      blocks: [
        {
          kind: 'paragraph',
          text: 'A reviewer needs to try the smallest tile on the puzzle board. With a finished iOS Simulator build, you can give them a live device in a browser. Expo Simulators requires a paid plan and a linked project.',
        },
        {
          kind: 'list',
          style: 'number',
          items: [
            'Sign in to EAS CLI. Add `.env.eas-simulator` to `.gitignore` so the local connection details stay private.',
            'Run `npx eas-cli@latest simulator:availability --json`. Continue only if `available` is `true`.',
            'Replace `BUILD_ID` below with the ID of your finished simulator build.',
          ],
        },
        {
          kind: 'code',
          language: 'bash',
          title: 'Start a 15-minute review',
          code: 'npx eas-cli@latest simulator:start \\\n  --platform ios --type web-preview-only \\\n  --build-id BUILD_ID --name "Tile size" \\\n  --max-duration-minutes 15 --non-interactive',
        },
        {
          kind: 'timeline',
          title: 'From launch to cleanup',
          events: [
            { label: 'Ready', detail: 'The CLI returns a session page and a browser preview link. Open the preview and confirm that the puzzle loads.' },
            { label: 'Review', detail: 'Share the default preview link with a reviewer who has project access. They can sign in and tap the tiles.' },
            { label: 'Stop', detail: 'Run `npx eas-cli@latest simulator:stop` from the same project when the review ends.' },
          ],
        },
        {
          kind: 'callout',
          tone: 'warning',
          text: 'The device keeps running after the command returns. Closing the preview tab still leaves the session using account time until it stops.',
        },
      ],
      sources: [
        { title: 'Get started with Expo Simulators', url: 'https://docs.expo.dev/eas/simulators/get-started.md' },
        { title: 'Share a simulator session', url: 'https://docs.expo.dev/eas/simulators/how-to/hand-off-a-session.md' },
      ],
    },
    {
      slug: 'refresh-a-remote-screen',
      title: 'Refresh a remote screen',
      summary: 'Connect a development build to Metro and check a change as you save it.',
      minutes: 2,
      blocks: [
        {
          kind: 'paragraph',
          text: 'The tiles need more space. To see each edit on a remote device, run a development build with `expo-dev-client`. A release build uses bundled JavaScript and cannot receive edits through Fast Refresh.',
        },
        {
          kind: 'sequence',
          title: 'How an edit reaches the screen',
          actors: [
            { id: 'app', label: 'Remote app' },
            { id: 'tunnel', label: 'Tunnel' },
            { id: 'metro', label: 'Metro' },
          ],
          messages: [
            { from: 'app', to: 'tunnel', label: 'Load app' },
            { from: 'tunnel', to: 'metro', label: 'Get bundle' },
            { from: 'metro', to: 'tunnel', label: 'JavaScript', reply: true },
            { from: 'tunnel', to: 'app', label: 'Load grid', reply: true },
            { from: 'metro', to: 'tunnel', label: 'Saved edit' },
            { from: 'tunnel', to: 'app', label: 'Refresh' },
          ],
        },
        {
          kind: 'list',
          style: 'number',
          items: [
            'Prepare a simulator build with `developmentClient` enabled. For iOS also set `ios.simulator` to `true`.',
            'Run `npx expo start --tunnel` in the project. Keep Metro running.',
            'Start a remote session with the development build ID. Pass the development client launch URL printed by Expo CLI to `--open-url`.',
            'Once the board loads, widen the tile gap and save. Check the space between tiles in the browser preview.',
          ],
        },
        {
          kind: 'callout',
          tone: 'warning',
          title: 'Close both connections',
          text: 'Anyone with the tunnel URL can reach Metro while it runs. Keep the URL private, stop Metro, and stop the simulator session when the test ends.',
        },
      ],
      sources: [
        { title: 'Use Fast Refresh on a remote simulator', url: 'https://docs.expo.dev/eas/simulators/how-to/iterate-on-your-code.md' },
      ],
    },
    {
      slug: 'capture-a-failure',
      title: 'Catch a disappearing tile',
      summary: 'Pair a screenshot or recording with the logs from the same test.',
      minutes: 2,
      blocks: [
        {
          kind: 'paragraph',
          text: 'A tile disappears when you tap Undo. A picture of the empty square shows the result. To find the step that caused it, start collecting evidence before the tap.',
        },
        {
          kind: 'flow',
          title: 'One tap, two views',
          nodes: [
            { id: 'start', label: 'Follow iOS app logs' },
            { id: 'action', label: 'Tap Undo once', tone: 'accent' },
            { id: 'screen', label: 'Save the grid', detail: 'Which tile vanished?' },
            { id: 'logs', label: 'Read the logs', detail: 'Did the move fail?' },
          ],
          edges: [
            { from: 'start', to: 'action' },
            { from: 'action', to: 'screen' },
            { from: 'action', to: 'logs' },
          ],
        },
        {
          kind: 'code',
          language: 'bash',
          title: 'Before the tap in an active iOS session',
          code: 'npx eas-cli@latest simulator:logs --follow',
        },
        {
          kind: 'code',
          language: 'bash',
          title: 'After the tap in a second terminal',
          code: 'npx eas-cli@latest simulator:control screenshot.capture \\\n  --id SESSION_ID --output ./undo.png',
        },
        {
          kind: 'paragraph',
          text: 'Replace `SESSION_ID` with the running session’s ID. If the tile comes back too quickly for a screenshot, stop the session and check the recording on its session page. Recordings can skip frames.',
        },
        {
          kind: 'callout',
          tone: 'tip',
          text: 'Include the starting board, the tap, and the expected tile in the bug report. Review logs and images for sensitive details before sharing them.',
        },
      ],
      sources: [
        { title: 'Capture screenshots, recordings, and logs', url: 'https://docs.expo.dev/eas/simulators/how-to/capture-evidence.md' },
      ],
    },
    {
      slug: 'repeat-a-maestro-check',
      title: 'Turn a tap into a Maestro test',
      summary: 'Describe a short interaction in YAML and check the visible result.',
      minutes: 2,
      blocks: [
        {
          kind: 'paragraph',
          text: 'A useful test gives the app a chance to fail. If a new puzzle starts with zero moves, checking that counter immediately tells you little about Undo. Make a move first.',
        },
        {
          kind: 'timeline',
          title: 'What should the counter show?',
          events: [
            { label: 'New puzzle', detail: 'The counter starts at zero.' },
            { label: 'Move a tile', detail: 'The counter must reach one before the test continues.' },
            { label: 'Undo', detail: 'The counter should return to zero.' },
          ],
        },
        {
          kind: 'code',
          language: 'yaml',
          title: '.maestro/undo.yml',
          code: `appId: APP_IDENTIFIER
---
- launchApp
- tapOn: "New puzzle"
- assertVisible: "0 moves"
- tapOn: "Move tile"
- assertVisible: "1 move"
- tapOn: "Undo"
- assertVisible: "0 moves"`,
        },
        {
          kind: 'paragraph',
          text: 'Replace `APP_IDENTIFIER` with the installed app’s `android.package` or `ios.bundleIdentifier` and match the text to its controls. With Maestro CLI and the app installed on a local test device, run `maestro test .maestro/undo.yml` from the project root.',
        },
        {
          kind: 'callout',
          tone: 'note',
          title: 'What did the test prove?',
          text: 'This test checks the counter. Add an assertion for the restored tile to catch a board that still has a gap. For continuous testing, an Expo Workflows `maestro` job runs the flow on its own device.',
        },
      ],
      sources: [
        { title: 'Run Maestro tests with Expo Workflows', url: 'https://docs.expo.dev/eas/workflows/examples/e2e-tests.md' },
        { title: 'Maestro flows and Expo Simulators', url: 'https://docs.expo.dev/eas/simulators/works-with/maestro.md' },
      ],
    },
  ],
} satisfies Topic;
