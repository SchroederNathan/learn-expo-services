import type { Topic } from '@/content/schema';

export default {
  slug: 'environment-variables',
  title: 'Environment variables',
  symbol: 'slider.horizontal.3',
  summary: 'Give each environment its own settings and see which values end up on a phone.',
  lessons: [
    {
      slug: 'add-a-public-setting',
      title: 'Show a preview badge',
      summary: 'Read a public setting from a local file and see when it changes.',
      minutes: 1,
      blocks: [
        {
          kind: 'paragraph',
          text: 'A preview of the timer looks just like the store version. Give it a small badge so testers can tell which one they opened. Start by adding a public label to a file in the project root.',
        },
        { kind: 'code', language: 'text', title: '.env.local', code: 'EXPO_PUBLIC_BADGE=Preview' },
        {
          kind: 'code',
          language: 'tsx',
          title: 'Badge.tsx',
          code: `import { Text } from 'react-native'

export function Badge() {
  const label = process.env.EXPO_PUBLIC_BADGE
  return label ? <Text>{label}</Text> : null
}`,
        },
        {
          kind: 'flow',
          title: 'How the label reaches the screen',
          nodes: [
            { id: 'local', label: 'Local setting', detail: 'Preview' },
            { id: 'bundle', label: 'Expo CLI', detail: 'Inserts the value into the JavaScript' },
            { id: 'screen', label: 'Badge on screen', tone: 'success' },
          ],
          edges: [
            { from: 'local', to: 'bundle' },
            { from: 'bundle', to: 'screen' },
          ],
        },
        {
          kind: 'paragraph',
          text: 'Render `<Badge />` on a screen. Change the value to `Practice` and fully reload the app to see the new label. Use direct dot notation as shown so Expo CLI can find the reference during bundling.',
        },
        {
          kind: 'callout',
          tone: 'warning',
          text: 'Anyone who can read the app bundle can see the value of an `EXPO_PUBLIC_` variable used in your app. Reserve this prefix for public information.',
        },
      ],
      sources: [
        { title: 'Use environment variables in Expo', url: 'https://docs.expo.dev/guides/environment-variables.md' },
      ],
    },
    {
      slug: 'set-a-project-variable',
      title: 'Give each environment a value',
      summary: 'Create a project setting in Expo Services and verify where it applies.',
      minutes: 2,
      blocks: [
        {
          kind: 'paragraph',
          text: 'A local badge helps on your own phone. To put the same badge in a cloud build, save the setting in Expo Services. Choose a **scope** for which projects can use it and an **environment** for when it applies.',
        },
        {
          kind: 'tree',
          title: 'One project, three environments',
          root: {
            label: 'EXPO_PUBLIC_BADGE',
            children: [
              { label: 'development', detail: 'Set to Practice' },
              { label: 'preview', detail: 'Set to Preview' },
              { label: 'production', detail: 'Leave unset to hide the badge' },
            ],
          },
        },
        {
          kind: 'code',
          language: 'bash',
          title: 'Set and check the preview value',
          code: 'eas env:set --scope project \\\n  --environment preview \\\n  --name EXPO_PUBLIC_BADGE \\\n  --value Preview \\\n  --visibility plaintext\neas env:list --environment preview',
        },
        {
          kind: 'paragraph',
          text: 'Find the name in the result and check the environment in the Expo dashboard. Repeat the first command with `development` and `Practice` to add the development value.',
        },
        {
          kind: 'callout',
          tone: 'tip',
          text: 'Project scope keeps this label specific to the timer. Choose account scope when several projects should share the same setting. Check for an account-wide value before assuming a name is unset.',
        },
      ],
      sources: [
        { title: 'Manage environment variables', url: 'https://docs.expo.dev/eas/environment-variables/manage.md' },
        { title: 'EAS CLI environment commands', url: 'https://docs.expo.dev/eas/cli.md' },
      ],
    },
    {
      slug: 'choose-visibility',
      title: 'Who can read a value?',
      summary: 'Choose visibility based on where a value needs to be available.',
      minutes: 1,
      blocks: [
        {
          kind: 'paragraph',
          text: 'The preview label must reach the screen. A credential used to install a private package only needs to reach a build job. Expo Services gives these settings different visibility options.',
        },
        {
          kind: 'compare',
          title: 'Where values are visible',
          columns: ['Readable in CLI', 'Build logs'],
          rows: [
            { label: 'Plain text', cells: ['Yes', 'Visible'] },
            { label: 'Sensitive', cells: ['Yes', 'Masked'] },
            { label: 'Secret', cells: ['No', 'Masked'] },
          ],
        },
        {
          kind: 'list',
          style: 'bullet',
          items: [
            'Use **plain text** for a public badge or another value meant to appear in the app.',
            'Choose **sensitive** when authorized developers need to retrieve a value but it should stay out of build logs.',
            'Use **secret** for a credential needed only by a remote build or workflow job. EAS CLI cannot read it while resolving app config locally.',
          ],
        },
        {
          kind: 'callout',
          tone: 'warning',
          title: 'Check the final bundle',
          text: 'Visibility controls access through Expo Services. A value copied into client code or public app config becomes readable on the device, even if its source was masked in logs.',
        },
      ],
      sources: [
        { title: 'Visibility and scope', url: 'https://docs.expo.dev/eas/environment-variables.md' },
        { title: 'Environment variable questions', url: 'https://docs.expo.dev/eas/environment-variables/faq.md' },
      ],
    },
    {
      slug: 'pull-preview-values',
      title: 'Reproduce a preview locally',
      summary: 'Pull settings into a local file and check whether they explain a difference.',
      minutes: 1,
      blocks: [
        {
          kind: 'paragraph',
          text: 'Your phone says **Practice** while a tester sees **Preview** on the same screen. Try the tester’s environment with the same code. First preserve any local overrides you need and check that `.env.local` is ignored by version control.',
        },
        {
          kind: 'code',
          language: 'bash',
          title: 'From the linked project',
          code: 'eas env:pull --environment preview\nnpx expo start',
        },
        {
          kind: 'sequence',
          title: 'Pull a local copy',
          actors: [
            { id: 'cli', label: 'EAS CLI' },
            { id: 'cloud', label: 'Expo' },
            { id: 'file', label: '.env.local' },
          ],
          messages: [
            { from: 'cli', to: 'cloud', label: 'Request preview' },
            { from: 'cloud', to: 'cli', label: 'Return readable values', reply: true },
            { from: 'cli', to: 'file', label: 'Write local copy' },
          ],
        },
        {
          kind: 'paragraph',
          text: 'Open the app and check the badge after a full reload. The file is a snapshot. If someone edits the remote value, pull again to get the change. To return to development, restore your overrides or pull the development environment.',
        },
        {
          kind: 'callout',
          tone: 'note',
          text: 'The pull can include sensitive values. Keep the file private. Variables marked secret stay on Expo servers.',
        },
      ],
      sources: [
        { title: 'Pull variables for development', url: 'https://docs.expo.dev/eas/environment-variables/manage.md' },
        { title: 'Environment variable visibility', url: 'https://docs.expo.dev/eas/environment-variables.md' },
      ],
    },
    {
      slug: 'match-build-and-update',
      title: 'Match the build and update settings',
      summary: 'Keep the expected environment when a new JavaScript bundle reaches a preview.',
      minutes: 2,
      blocks: [
        {
          kind: 'paragraph',
          text: 'A preview badge disappears after an update. The update reached the right phones, but it may have been bundled with production settings. A **channel** routes updates to builds. An **environment** supplies the values used to create the bundle.',
        },
        {
          kind: 'code',
          language: 'json',
          title: 'Build settings in eas.json',
          code: `{
  "build": {
    "preview": {
      "distribution": "internal",
      "channel": "preview",
      "environment": "preview"
    }
  }
}`,
        },
        {
          kind: 'flow',
          title: 'Keep both bundles consistent',
          nodes: [
            { id: 'env', label: 'Preview environment', detail: 'Badge set to Preview' },
            { id: 'build', label: 'Expo Build', detail: 'Embedded bundle' },
            { id: 'update', label: 'Expo Update', detail: 'New bundle' },
            { id: 'app', label: 'Same preview badge', tone: 'success' },
          ],
          edges: [
            { from: 'env', to: 'build' },
            { from: 'env', to: 'update' },
            { from: 'build', to: 'app' },
            { from: 'update', to: 'app' },
          ],
        },
        {
          kind: 'paragraph',
          text: 'For an app configured with Expo Update and an installed build on this channel, publish a compatible update with the environment selected explicitly.',
        },
        {
          kind: 'code',
          language: 'bash',
          code: 'eas update --channel preview \\\n  --environment preview \\\n  --message "Restore the preview badge"',
        },
        {
          kind: 'callout',
          tone: 'note',
          text: 'SDK 55 and later require `--environment` for updates. Expo uses the selected remote values and skips local `.env` files. Changing a dashboard value takes effect when you create a new bundle.',
        },
      ],
      sources: [
        { title: 'Use environments for builds and updates', url: 'https://docs.expo.dev/eas/environment-variables/usage.md' },
        { title: 'Set a channel for a build', url: 'https://docs.expo.dev/build/updates.md' },
      ],
    },
  ],
} satisfies Topic;
