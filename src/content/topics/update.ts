import type { Topic } from '@/content/schema';

export default {
  slug: 'update',
  title: 'Expo Update',
  symbol: 'arrow.triangle.2.circlepath',
  summary: 'Deliver compatible fixes to installed apps, check what arrived and recover from a bad release.',
  lessons: [
    {
      slug: 'update-or-build',
      title: 'Can this fix ship as an update?',
      summary: 'Decide whether a change needs a new app installation.',
      minutes: 1,
      blocks: [
        {
          kind: 'paragraph',
          text: 'A timer shows 60 seconds as 0 minutes. Fixing the conversion in JavaScript can reach an installed app through **Expo Update**. Adding a native alarm module to the same timer requires a new build.',
        },
        {
          kind: 'compare',
          title: 'What changed?',
          columns: ['Change', 'Delivery'],
          rows: [
            { label: 'Time label', cells: ['Time conversion', 'Update'] },
            { label: 'Play button', cells: ['Bundled image', 'Update'] },
            { label: 'Alarm', cells: ['Native module', 'Build'] },
          ],
        },
        {
          kind: 'paragraph',
          text: 'A build contains native code and a starting copy of the JavaScript and assets. The `expo-updates` library can replace that second part with a compatible download.',
        },
        {
          kind: 'callout',
          tone: 'tip',
          title: 'Check the whole change',
          text: 'If a small text fix also imports a new native library, split the fix out or ship both changes in a new build. App store review rules still apply.',
        },
      ],
      sources: [
        { title: 'Expo Update', url: 'https://docs.expo.dev/eas-update/introduction.md' },
        { title: 'How Expo Update works', url: 'https://docs.expo.dev/eas-update/how-it-works.md' },
      ],
    },
    {
      slug: 'configure-preview',
      title: 'Prepare a preview build',
      summary: 'Give a release build the settings it needs to check for updates.',
      minutes: 2,
      blocks: [
        {
          kind: 'paragraph',
          text: 'Start with a project configured for Expo Build and a `preview` profile for internal distribution. The installed app needs to know where to check for updates and which ones it can run.',
        },
        {
          kind: 'code',
          language: 'bash',
          title: 'From the project directory',
          code: `npx expo install expo-updates
eas update:configure`,
        },
        {
          kind: 'tree',
          title: 'Review the generated settings',
          root: {
            label: 'Project',
            children: [
              {
                label: 'App configuration',
                children: [
                  { label: 'updates.url', detail: 'Where the app checks' },
                  { label: 'runtimeVersion', detail: 'Which native code it expects' },
                ],
              },
              {
                label: 'eas.json',
                children: [{ label: 'build.preview.channel', detail: 'The preview audience' }],
              },
            ],
          },
        },
        {
          kind: 'paragraph',
          text: 'Confirm the channel is `preview`. If the profile has a custom name, check its channel explicitly. Then create and install a fresh release build for the test device.',
        },
        {
          kind: 'code',
          language: 'bash',
          title: 'Example for Android',
          code: 'eas build --platform android --profile preview',
        },
        {
          kind: 'callout',
          tone: 'note',
          title: 'Why build now?',
          text: 'A copy installed before setup still has its original native settings. Publishing an update cannot add the update library to that copy.',
        },
      ],
      sources: [
        {
          title: 'Get started with Expo Update',
          url: 'https://docs.expo.dev/eas-update/getting-started.md',
        },
        { title: 'How Expo Update works', url: 'https://docs.expo.dev/eas-update/how-it-works.md' },
      ],
    },
    {
      slug: 'follow-the-channel',
      title: 'Follow a channel to its branch',
      summary: 'Find the update an installed build can actually receive.',
      minutes: 2,
      blocks: [
        {
          kind: 'paragraph',
          text: 'Imagine an Android build on channel `preview` with runtime `2.0`. The channel is a name stored in the build. It points to a **branch** on the server, where Expo keeps a history of published updates.',
        },
        {
          kind: 'flow',
          title: 'An example lookup',
          nodes: [
            { id: 'app', label: 'Android app', tone: 'neutral', detail: 'Runtime 2.0' },
            { id: 'channel', label: 'preview', tone: 'accent', detail: 'Channel' },
            { id: 'branch', label: 'timer-fixes', tone: 'accent', detail: 'Branch' },
            { id: 'new', label: 'Latest', tone: 'warning', detail: 'Android 2.1' },
            { id: 'old', label: 'Earlier', tone: 'success', detail: 'Android 2.0' },
          ],
          edges: [
            { from: 'app', to: 'channel' },
            { from: 'channel', to: 'branch' },
            { from: 'branch', to: 'new' },
            { from: 'branch', to: 'old' },
          ],
          caption: 'The earlier update wins because both its platform and runtime match.',
        },
        {
          kind: 'code',
          language: 'bash',
          title: 'Inspect the link, then its history',
          code: `eas channel:view preview
eas branch:view timer-fixes`,
        },
        {
          kind: 'paragraph',
          text: 'Use the branch name returned by the first command. Branches often share a name with their channel, but a channel can point elsewhere. Changing that link affects every build that checks the channel.',
        },
      ],
      sources: [
        { title: 'How Expo Update works', url: 'https://docs.expo.dev/eas-update/how-it-works.md' },
        {
          title: 'Manage branches and channels with EAS CLI',
          url: 'https://docs.expo.dev/eas-update/eas-cli.md',
        },
      ],
    },
    {
      slug: 'publish-a-fix',
      title: 'Publish a fix to preview',
      summary: 'Choose a destination, export settings and an easy way to verify the change.',
      minutes: 2,
      blocks: [
        {
          kind: 'paragraph',
          text: 'With the preview build installed, change a timer label from “Begin” to “Start” in the app code. Verify the project and preview channel before publishing. Anyone with a matching preview build could see this edit.',
        },
        {
          kind: 'code',
          language: 'bash',
          title: 'Publish the Android example',
          code: `eas update --platform android \\
  --channel preview \\
  --environment preview \\
  --message "Rename Begin to Start"`,
        },
        {
          kind: 'sequence',
          title: 'What the command does',
          actors: [
            { id: 'cli', label: 'EAS CLI' },
            { id: 'metro', label: 'Metro' },
            { id: 'service', label: 'Expo Update' },
          ],
          messages: [
            { from: 'cli', to: 'metro', label: 'Export Android code' },
            { from: 'metro', to: 'cli', label: 'Bundle and assets', reply: true },
            { from: 'cli', to: 'service', label: 'Publish to preview' },
            { from: 'service', to: 'cli', label: 'Update details', reply: true },
          ],
        },
        {
          kind: 'list',
          style: 'bullet',
          items: [
            '`--channel` selects the branch through its channel mapping.',
            '`--environment` selects the variables used during export. SDK 55 and later require this flag.',
            '`--message` helps identify this change in the update history.',
          ],
        },
        {
          kind: 'callout',
          tone: 'tip',
          title: 'Check the result',
          text: 'Open the published update in the dashboard. Verify Android, the expected runtime and the message before testing on a device.',
        },
      ],
      sources: [
        {
          title: 'Get started with Expo Update',
          url: 'https://docs.expo.dev/eas-update/getting-started.md',
        },
        { title: 'How Expo Update works', url: 'https://docs.expo.dev/eas-update/how-it-works.md' },
        { title: 'EAS CLI reference', url: 'https://docs.expo.dev/eas/cli.md' },
      ],
    },
    {
      slug: 'two-launches',
      title: 'See the fix on a device',
      summary: 'Tell when a downloaded update will first appear on screen.',
      minutes: 1,
      blocks: [
        {
          kind: 'paragraph',
          text: 'The preview build can still show “Begin” on the first launch after publishing “Start”. With the default settings, the app opens immediately using code already on the device.',
        },
        {
          kind: 'timeline',
          title: 'Try two cold launches',
          events: [
            {
              label: 'Start from a closed app',
              detail: 'Fully close the release build and open it with a network connection.',
            },
            {
              label: 'Allow the download',
              detail: 'The app checks for an update, reads its list of files and fetches missing assets.',
            },
            {
              label: 'Close and reopen',
              detail: 'Once the download finishes, the next cold launch should show “Start”.',
            },
          ],
        },
        {
          kind: 'callout',
          tone: 'note',
          title: 'What counts as a launch?',
          text: 'Switching to another app and back can resume the same process. Fully close the app between tests. A preview release build tests this startup behavior directly.',
        },
      ],
      sources: [
        { title: 'Downloading updates', url: 'https://docs.expo.dev/eas-update/download-updates.md' },
        { title: 'How Expo Update works', url: 'https://docs.expo.dev/eas-update/how-it-works.md' },
        { title: 'Preview updates', url: 'https://docs.expo.dev/eas-update/preview.md' },
      ],
    },
    {
      slug: 'missing-update',
      title: 'Trace a missing update',
      summary: 'Narrow down why a preview build still shows the old screen.',
      minutes: 2,
      blocks: [
        {
          kind: 'paragraph',
          text: 'The dashboard shows a successful publish, yet an Android phone still says “Begin” after two cold launches. Start with the installed build. The settings in a local checkout may have changed since that build was created.',
        },
        {
          kind: 'list',
          style: 'number',
          items: [
            'Find the build in the dashboard. Record its project, platform, channel and runtime.',
            'Check which branch the channel points to and whether the channel is paused.',
            'Open that branch and find the newest update for the same platform and runtime.',
          ],
        },
        {
          kind: 'code',
          language: 'bash',
          title: 'If the channel is preview',
          code: `eas channel:view preview
eas branch:list`,
        },
        {
          kind: 'compare',
          title: 'Read the evidence',
          columns: ['Observation', 'Next check'],
          rows: [
            { label: 'Branch', cells: ['Fix is elsewhere', 'Publish target'] },
            { label: 'Runtime', cells: ['2.0 vs 2.1', 'Native changes'] },
            { label: 'Match', cells: ['Still old', 'Device logs'] },
          ],
        },
        {
          kind: 'paragraph',
          text: 'If the details match, inspect update logs for a failed asset download or a crash during launch. Either can leave older code on screen.',
        },
        {
          kind: 'callout',
          tone: 'warning',
          title: 'Keep runtime checks intact',
          text: 'If the fix needs a native feature missing from the phone, install a compatible build before testing it.',
        },
      ],
      sources: [
        { title: 'Expo Update debugging', url: 'https://docs.expo.dev/eas-update/debug.md' },
        {
          title: 'Manage branches and channels with EAS CLI',
          url: 'https://docs.expo.dev/eas-update/eas-cli.md',
        },
        {
          title: 'Runtime versions and updates',
          url: 'https://docs.expo.dev/eas-update/runtime-versions.md',
        },
      ],
    },
    {
      slug: 'promote-tested-code',
      title: 'Promote a tested update',
      summary: 'Decide when a tested bundle can move from staging to production.',
      minutes: 2,
      blocks: [
        {
          kind: 'paragraph',
          text: 'A staging app has passed its timer tests. Before promoting the update, check whether staging and production use the same platform, runtime, environment values and update signing configuration.',
        },
        {
          kind: 'flow',
          title: 'Can the bundle be reused?',
          nodes: [
            { id: 'test', label: 'Staging passed', tone: 'accent' },
            { id: 'same', label: 'Same settings', tone: 'success', detail: 'Republish' },
            { id: 'diff', label: 'Different values', tone: 'warning', detail: 'Export and retest' },
          ],
          edges: [{ from: 'test', to: 'same' }, { from: 'test', to: 'diff' }],
        },
        {
          kind: 'paragraph',
          text: 'With matching settings, select the tested update group from staging and republish it to the production channel. This keeps the exact bundle used in testing.',
        },
        {
          kind: 'code',
          language: 'bash',
          title: 'Only for an approved release',
          code: `eas update:republish --branch staging \\
  --destination-channel production`,
        },
        {
          kind: 'callout',
          tone: 'warning',
          title: 'Check embedded values',
          text: 'If the bundle contains a staging API address, republishing preserves it. Export from the tested commit with the intended environment and verify that version before releasing it.',
        },
      ],
      sources: [
        { title: 'Deploy updates', url: 'https://docs.expo.dev/eas-update/deployment.md' },
        {
          title: 'Manage branches and channels with EAS CLI',
          url: 'https://docs.expo.dev/eas-update/eas-cli.md',
        },
        { title: 'EAS CLI reference', url: 'https://docs.expo.dev/eas/cli.md' },
      ],
    },
    {
      slug: 'gradual-rollout',
      title: 'Release in stages',
      summary: 'Limit who can receive an update while checking for regressions.',
      minutes: 2,
      blocks: [
        {
          kind: 'paragraph',
          text: 'A timer now restores its previous duration at launch. Try a per-update rollout on an existing preview branch so only part of the test audience gets the new behavior first.',
        },
        {
          kind: 'code',
          language: 'bash',
          title: 'Start a preview rollout',
          code: `eas update --channel preview \\
  --platform android \\
  --environment preview \\
  --rollout-percentage 10 \\
  --message "Restore timer duration"`,
        },
        {
          kind: 'chart',
          title: 'A possible rollout plan',
          type: 'bar',
          unit: '%',
          points: [{ x: 'Trial', y: 10 }, { x: 'Expand', y: 40 }, { x: 'Finish', y: 100 }],
          caption: 'Illustrative percentages of eligible users. Downloads still depend on when apps check.',
        },
        {
          kind: 'paragraph',
          text: 'Inspect the rollout with `eas update:list`. Check launch failures and test whether the duration survives a restart. If results look good, use `eas update:edit` to increase the percentage. Setting it to 100 finishes the rollout.',
        },
        {
          kind: 'callout',
          tone: 'note',
          title: 'If the timer breaks',
          text: 'Use `eas update:revert-update-rollout` to return to the previous version. Reverting deletes the rollout update group.',
        },
      ],
      sources: [
        { title: 'Rollouts', url: 'https://docs.expo.dev/eas-update/rollouts.md' },
        {
          title: 'Get started with Expo Update',
          url: 'https://docs.expo.dev/eas-update/getting-started.md',
        },
      ],
    },
    {
      slug: 'recover-an-update',
      title: 'Recover from a faulty release',
      summary: 'Choose between pausing delivery, rolling back and publishing a fix.',
      minutes: 2,
      blocks: [
        {
          kind: 'paragraph',
          text: 'An update has finished rolling out, but the timer now opens with a blank screen. First determine whether the change wrote a new format to device storage. That affects which recovery options are safe.',
        },
        {
          kind: 'compare',
          title: 'What should the app run?',
          columns: ['Code used', 'Effect'],
          rows: [
            { label: 'Pause', cells: ['Current copy', 'Stop delivery'] },
            { label: 'Republish', cells: ['Earlier update', 'New download'] },
            { label: 'Embedded', cells: ['Build copy', 'Use local copy'] },
          ],
        },
        {
          kind: 'paragraph',
          text: '`eas channel:pause preview` stops further delivery to the preview channel. Devices keep running what they have. Resume the channel when the chosen recovery is ready so devices can receive it.',
        },
        {
          kind: 'code',
          language: 'bash',
          title: 'Choose a rollback interactively',
          code: 'eas update:rollback',
        },
        {
          kind: 'list',
          style: 'number',
          items: [
            'On a test device, reproduce the failure with saved timer data.',
            'Try a previous published update or the copy embedded in the build. Check that it can read the saved duration.',
            'If older code cannot read the new format, publish a compatible fix that handles both formats.',
          ],
        },
        {
          kind: 'callout',
          tone: 'tip',
          title: 'Verify recovery',
          text: 'Use the affected build to check for the recovery update, reopen it and confirm the saved timer still works.',
        },
      ],
      sources: [
        { title: 'Rollbacks', url: 'https://docs.expo.dev/eas-update/rollbacks.md' },
        {
          title: 'Manage branches and channels with EAS CLI',
          url: 'https://docs.expo.dev/eas-update/eas-cli.md',
        },
        { title: 'Error recovery', url: 'https://docs.expo.dev/eas-update/error-recovery.md' },
      ],
    },
  ],
} satisfies Topic;
