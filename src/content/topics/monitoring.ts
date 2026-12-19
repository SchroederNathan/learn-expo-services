import type { Topic } from '@/content/schema';

export default {
  slug: 'monitoring',
  title: 'Monitoring',
  symbol: 'waveform.path.ecg',
  summary: 'Use Expo Observe to investigate delays and Expo Insights to track usage and test results.',
  lessons: [
    {
      slug: 'measure-when-the-app-is-ready',
      title: 'When is the app ready?',
      summary: 'Measure the gap between the first render and the first usable screen.',
      minutes: 2,
      blocks: [
        {
          kind: 'paragraph',
          text: 'A puzzle board can appear while its tiles are still loading. **Expo Observe** lets you record two moments during startup. Time to first render measures how long the initial layout takes. Time to interactive measures how long the player waits before making a move is possible.',
        },
        {
          kind: 'timeline',
          title: 'A launch with a saved puzzle',
          events: [
            { label: 'App opens', detail: 'Startup timing begins.' },
            { label: 'First render', detail: 'The empty grid renders while the app restores the puzzle.' },
            { label: 'Interactive', detail: 'The splash screen has gone and the tiles respond to taps.' },
          ],
        },
        {
          kind: 'list',
          style: 'number',
          items: [
            'In a linked SDK 59 project, run `npx expo install expo-observe`.',
            'Import `ObserveRoot` from `expo-observe` in the root layout. Export your layout with `export default ObserveRoot.wrap(RootLayout)` to measure first render.',
            'Import `ObserveInteractiveMarker` from the same package in each possible entry screen. Mount it once that screen can accept input.',
          ],
        },
        {
          kind: 'code',
          language: 'tsx',
          title: 'Inside the puzzle screen’s JSX',
          code: '{tilesReady && splashHidden && <ObserveInteractiveMarker />}',
        },
        {
          kind: 'paragraph',
          text: 'Create a new release build, launch it, and check **App startup** under **Observe** in the project dashboard. Expo Go lacks the native library. Debug builds skip sending metrics by default.',
        },
      ],
      sources: [
        { title: 'Set up Expo Observe', url: 'https://docs.expo.dev/eas/observe/get-started.md' },
        { title: 'Observe API for SDK 59', url: 'https://docs.expo.dev/versions/v59.0.0/sdk/observe.md' },
        { title: 'Expo Observe dashboard', url: 'https://docs.expo.dev/eas/observe/dashboard.md' },
      ],
    },
    {
      slug: 'trace-a-slow-operation',
      title: 'Trace a slow operation',
      summary: 'Time individual steps to see where an app spends its loading time.',
      minutes: 2,
      blocks: [
        {
          kind: 'paragraph',
          text: 'Loading a saved puzzle feels slow. Reading the save file and arranging the tiles are two different jobs. A **span** measures one operation. A **trace** connects related spans so you can see where the time went.',
        },
        {
          kind: 'tree',
          title: 'An example trace',
          root: {
            label: 'puzzle.load',
            detail: 'The full operation took 450 ms.',
            children: [
              { label: 'puzzle.read', detail: 'Reading the saved board took 40 ms.' },
              { label: 'puzzle.arrange', detail: 'Arranging tiles took 400 ms.' },
            ],
          },
          caption: 'Illustrative timings. The parent also covers work between steps.',
        },
        {
          kind: 'code',
          language: 'ts',
          title: 'Wrap the existing puzzle functions',
          code: `import { Observe } from 'expo-observe'

async function loadPuzzle() {
  return Observe.withSpan('puzzle.load', async parent => {
    const saved = await Observe.withSpan(
      'puzzle.read', () => readBoard(), { parent }
    )
    return Observe.withSpan(
      'puzzle.arrange', () => arrangeTiles(saved), { parent }
    )
  })
}`,
        },
        {
          kind: 'paragraph',
          text: 'Pass `parent` explicitly. Without it each span starts a separate trace. The wrapper ends a span when its callback finishes or its promise settles. Each span counts as one event.',
        },
        {
          kind: 'callout',
          tone: 'tip',
          text: 'Open **Traces** under **Observe** and compare several `puzzle.load` traces. If arranging tiles consistently takes the most time, investigate that function first. Use stable names and keep puzzle contents out of attributes.',
        },
      ],
      sources: [
        { title: 'Custom traces in Expo Observe', url: 'https://docs.expo.dev/eas/observe/traces.md' },
        { title: 'Observe API for SDK 59', url: 'https://docs.expo.dev/versions/v59.0.0/sdk/observe.md' },
      ],
    },
    {
      slug: 'spot-slow-update-downloads',
      title: 'Spot slow update downloads',
      summary: 'Compare typical downloads with the slowest group after publishing an update.',
      minutes: 2,
      blocks: [
        {
          kind: 'paragraph',
          text: 'An update adds a new set of puzzle backgrounds. The typical download still takes a second, yet some devices take much longer. An app that includes both Expo Update and Expo Observe records download timing automatically.',
        },
        {
          kind: 'chart',
          type: 'bar',
          title: 'P90 download time by update',
          unit: 'Seconds',
          points: [
            { x: 'Tiles', y: 2 },
            { x: 'Hints', y: 2.2 },
            { x: 'Art', y: 6 },
          ],
          caption: 'Illustrative data. Each update has a median download time of one second.',
        },
        {
          kind: 'paragraph',
          text: 'The **median** marks the halfway point. A **P90** of six seconds means roughly 90% of downloads took six seconds or less. The remaining downloads took longer. The median alone hides that change.',
        },
        {
          kind: 'list',
          style: 'number',
          items: [
            'In the project dashboard, open **Observe** and choose **Expo Update**. Set a time range that includes the releases.',
            'Sort **Recent updates** by P90. Check how many devices downloaded each update before drawing conclusions from a small sample.',
            'Open a row to inspect individual downloads. Compare similar devices and review any new assets. A timing change alone cannot tell you which asset caused it.',
          ],
        },
        {
          kind: 'callout',
          tone: 'note',
          text: 'On the dashboard’s download chart, a marker indicates the first download of the update. That can happen after publication.',
        },
      ],
      sources: [
        { title: 'Expo Update download performance', url: 'https://docs.expo.dev/eas/observe/eas-update.md' },
      ],
    },
    {
      slug: 'read-app-usage',
      title: 'Which versions still get used?',
      summary: 'Find out what Expo Insights can tell you from update checks and cold starts.',
      minutes: 1,
      blocks: [
        {
          kind: 'paragraph',
          text: 'You plan to change the format of saved puzzles. Before retiring the old format, check whether older store versions still launch. Open **Insights** in the project dashboard and select **App usage**.',
        },
        {
          kind: 'compare',
          title: 'Where usage data comes from',
          columns: ['Signal', 'Breakdown'],
          rows: [
            { label: 'Expo Update', cells: ['Update checks', 'Time and platform'] },
            { label: 'expo-insights', cells: ['Cold starts', 'Also store version'] },
          ],
        },
        {
          kind: 'paragraph',
          text: 'Expo Update already supplies a limited usage view through its update requests. For a store version breakdown, run `npx expo install expo-insights` in a linked project, then create and distribute a new build. It reports cold starts automatically.',
        },
        {
          kind: 'callout',
          tone: 'warning',
          title: 'Check which builds can report',
          text: 'Adding the library today cannot make an older installation report cold starts. A missing version in the chart is weak evidence for retiring support if that build never included the library.',
        },
      ],
      sources: [
        { title: 'App usage in Expo Insights', url: 'https://docs.expo.dev/eas-insights/app-usage.md' },
      ],
    },
    {
      slug: 'find-flaky-tests',
      title: 'A passing test that needs retries',
      summary: 'Read Maestro results in Expo Insights and locate recurring failures.',
      minutes: 2,
      blocks: [
        {
          kind: 'paragraph',
          text: 'A test for Undo has a 100% pass rate. It also needs a second attempt every few runs. **Expo Insights** counts a successful retry as a pass and marks that run as flaky.',
        },
        {
          kind: 'flow',
          title: 'How one flow run is counted',
          nodes: [
            { id: 'first', label: 'First attempt' },
            { id: 'passed', label: 'Passed', tone: 'success' },
            { id: 'retry', label: 'Retry if allowed' },
            { id: 'flaky', label: 'Flaky', detail: 'Counts as a pass', tone: 'warning' },
            { id: 'failed', label: 'Failed', detail: 'No attempt passed', tone: 'danger' },
          ],
          edges: [
            { from: 'first', to: 'passed', label: 'Pass' },
            { from: 'first', to: 'retry', label: 'Fail' },
            { from: 'retry', to: 'flaky', label: 'Pass' },
            { from: 'retry', to: 'failed', label: 'Exhausted' },
          ],
        },
        {
          kind: 'list',
          style: 'number',
          items: [
            'On a Production or Enterprise plan, open **Insights** and select **Maestro**. Keep the default JUnit output on the Expo Workflows `maestro` job so results appear.',
            'Filter to one branch and sort by **Flake rate**. Check the run count and select the Undo flow.',
            'Inspect **Error patterns** and **Recent runs**. If the same tile keeps going missing, reproduce that sequence and check when the board finishes loading.',
          ],
        },
        {
          kind: 'callout',
          tone: 'tip',
          text: 'Use the individual workflow run for the latest result. Trend data in Insights can take time to appear.',
        },
      ],
      sources: [
        { title: 'Maestro results in Expo Insights', url: 'https://docs.expo.dev/eas-insights/maestro.md' },
      ],
    },
  ],
} satisfies Topic;
