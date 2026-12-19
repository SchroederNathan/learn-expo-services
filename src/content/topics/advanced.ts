import type { Topic } from '@/content/schema';

export default {
  slug: 'advanced',
  title: 'Advanced integrations',
  symbol: 'puzzlepiece.extension',
  summary: 'Run two app variants, extend Expo Build, and connect a server to Expo Services.',
  lessons: [
    {
      slug: 'install-two-app-variants',
      title: 'Keep the store app installed',
      summary: 'Give a development build its own identity so both versions fit on one phone.',
      minutes: 2,
      blocks: [
        {
          kind: 'paragraph',
          text: 'You want to compare a new puzzle board with the store version on the same phone. A second icon helps you tell them apart. A separate app identifier lets the operating system keep both installed.',
        },
        {
          kind: 'flow',
          title: 'One project, two installations',
          nodes: [
            { id: 'source', label: 'Dynamic app config' },
            { id: 'dev', label: 'Development', detail: 'Add a Dev label. Give both identifiers a .dev suffix.', tone: 'accent' },
            { id: 'prod', label: 'Production', detail: 'Preserve the existing store name and identifiers.' },
          ],
          edges: [
            { from: 'source', to: 'dev' },
            { from: 'source', to: 'prod' },
          ],
        },
        {
          kind: 'list',
          style: 'number',
          items: [
            'For a project that generates its native directories, set `APP_VARIANT` to `development` in the development build profile’s `env` object in `eas.json`.',
            'Read `process.env.APP_VARIANT` in `app.config.js`. For development, append `.dev` to the existing `android.package` and `ios.bundleIdentifier` values. Give the app a distinct name.',
            'Build and install the development variant. Use the same setting when starting Metro and check that the new icon opens the development build.',
          ],
        },
        {
          kind: 'code',
          language: 'bash',
          title: 'Start Metro on macOS or Linux',
          code: 'APP_VARIANT=development npx expo start --dev-client',
        },
        {
          kind: 'callout',
          tone: 'tip',
          text: 'Check services tied to the app identifier. For example, a push provider may need a separate registration for the development variant. Match the variant’s environment when publishing an update too.',
        },
      ],
      sources: [
        { title: 'Install app variants on one device', url: 'https://docs.expo.dev/build-reference/variants.md' },
      ],
    },
    {
      slug: 'run-a-build-hook',
      title: 'Check assets during a build',
      summary: 'Run a package script when Expo Build has installed the tools it needs.',
      minutes: 2,
      blocks: [
        {
          kind: 'paragraph',
          text: 'A puzzle pack references an image that never made it into the project. A validation script can catch the missing file before compilation. Choose a **build lifecycle hook** based on what the script needs to run.',
        },
        {
          kind: 'timeline',
          title: 'When scripts can run',
          events: [
            { label: 'Before installation', detail: '`eas-build-pre-install` runs before project dependencies are available.' },
            { label: 'After installation', detail: '`eas-build-post-install` runs after dependency installation, any required Prebuild step, and CocoaPods installation on iOS.' },
            { label: 'At completion', detail: '`eas-build-on-complete` can read `EAS_BUILD_STATUS` to distinguish a finished build from an error. Cancellation has a separate hook.' },
          ],
        },
        {
          kind: 'paragraph',
          text: 'Suppose `scripts/check-tiles.mjs` uses a package from your project to read the puzzle catalog. Have the script print any missing filenames and exit with a nonzero status on failure. Merge this entry into your existing scripts.',
        },
        {
          kind: 'code',
          language: 'json',
          title: 'package.json excerpt',
          code: `{
  "scripts": {
    "eas-build-post-install": "node scripts/check-tiles.mjs"
  }
}`,
        },
        {
          kind: 'callout',
          tone: 'note',
          text: 'Run the script locally against a sample catalog with a missing tile to check the error. Standard Expo Build jobs call the hook automatically. In a custom build, add an explicit step to run the script.',
        },
      ],
      sources: [
        { title: 'Expo Build lifecycle hooks', url: 'https://docs.expo.dev/build-reference/npm-hooks.md' },
      ],
    },
    {
      slug: 'receive-build-webhooks',
      title: 'Receive build results on a server',
      summary: 'Use a webhook to update a release checklist when a build finishes.',
      minutes: 2,
      blocks: [
        {
          kind: 'paragraph',
          text: 'A release checklist needs a result for each platform. A **webhook** lets Expo Services send a request to your server when a build finishes. Your server can update the checklist without repeatedly asking for status.',
        },
        {
          kind: 'sequence',
          title: 'A successful delivery',
          actors: [
            { id: 'expo', label: 'Expo' },
            { id: 'route', label: 'Server' },
            { id: 'store', label: 'Checklist' },
          ],
          messages: [
            { from: 'expo', to: 'route', label: 'Signed POST' },
            { from: 'route', to: 'store', label: 'Save result' },
            { from: 'store', to: 'route', label: 'Saved', reply: true },
            { from: 'route', to: 'expo', label: 'HTTP 200', reply: true },
          ],
          caption: 'The server verifies the signature before it writes the result.',
        },
        {
          kind: 'list',
          style: 'number',
          items: [
            'Create an HTTPS endpoint that accepts POST requests. An Expo Router API route deployed to Expo Hosting can handle them.',
            'Run `npx eas-cli@latest webhook:create` in the linked project. Choose `BUILD` and enter the endpoint and a signing key of at least 16 characters. Keep the matching key on the server.',
            'Verify `expo-signature` against the original request body using the method in the Expo webhook guide. Reject invalid requests before processing any JSON.',
            'Use the build’s `id` to save one record with its `platform` and `status`. Return a successful response once the result is stored.',
          ],
        },
        {
          kind: 'callout',
          tone: 'tip',
          title: 'Allow for a second delivery',
          text: 'Expo retries responses outside the 200 to 399 range. If a save succeeds but the server returns a 500, a retry should update the same row. Try processing one verified test event twice and check that the checklist still shows one build.',
        },
      ],
      sources: [
        { title: 'Expo Services webhooks', url: 'https://docs.expo.dev/eas/webhooks.md' },
      ],
    },
    {
      slug: 'check-push-receipts',
      title: 'Did the notification get through?',
      summary: 'Use a ticket and a receipt to follow a notification to the platform provider.',
      minutes: 2,
      blocks: [
        {
          kind: 'paragraph',
          text: 'A daily puzzle is ready. Your server sends a reminder through the **Expo Push Service** and gets an accepted ticket. Has the phone shown the alert? The ticket confirms only the first step.',
        },
        {
          kind: 'sequence',
          title: 'From request to receipt',
          actors: [
            { id: 'app', label: 'Server' },
            { id: 'expo', label: 'Expo Push' },
            { id: 'provider', label: 'FCM or APNs' },
          ],
          messages: [
            { from: 'app', to: 'expo', label: 'Reminder' },
            { from: 'expo', to: 'app', label: 'Ticket ID', reply: true },
            { from: 'expo', to: 'provider', label: 'Forward' },
            { from: 'provider', to: 'expo', label: 'Result', reply: true },
            { from: 'app', to: 'expo', label: 'Check ID' },
            { from: 'expo', to: 'app', label: 'Receipt', reply: true },
          ],
        },
        {
          kind: 'list',
          style: 'number',
          items: [
            'Configure platform credentials and use `expo-notifications` to request permission and obtain an Expo push token. Register it with your server.',
            'Send the reminder and check each ticket. Save each successful ticket ID with its corresponding destination.',
            'Look up receipts about 15 minutes later. Expo clears them after 24 hours. A successful receipt means the Android or iOS push service accepted the message. The device may still be offline.',
          ],
        },
        {
          kind: 'callout',
          tone: 'warning',
          title: 'Retire invalid destinations',
          text: 'If a ticket or receipt reports `DeviceNotRegistered`, stop sending to that push token until the app registers again. For a temporary HTTP 429 response, wait and retry with progressively longer delays.',
        },
      ],
      sources: [
        { title: 'Set up Expo push notifications', url: 'https://docs.expo.dev/push-notifications/push-notifications-setup.md' },
        { title: 'Send notifications and check receipts', url: 'https://docs.expo.dev/push-notifications/sending-notifications.md' },
      ],
    },
  ],
} satisfies Topic;
