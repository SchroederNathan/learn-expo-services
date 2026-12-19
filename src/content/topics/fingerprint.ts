import type { Topic } from '@/content/schema';

export default {
  slug: 'fingerprint',
  title: 'Expo Fingerprint',
  symbol: 'touchid',
  summary: 'Compare native inputs, choose a runtime policy and investigate surprising matches.',
  lessons: [
    {
      slug: 'read-a-fingerprint',
      title: 'What a fingerprint measures',
      summary: 'Recognize the inputs that can change the native part of an app.',
      minutes: 1,
      blocks: [
        {
          kind: 'paragraph',
          text: 'Two versions of a drawing app may paint different colors yet run on the same native code. **Expo Fingerprint** summarizes the project inputs that could change that code. The result is a short value called a hash.',
        },
        {
          kind: 'flow',
          title: 'One platform at a time',
          nodes: [
            { id: 'files', label: 'Native files' },
            { id: 'packages', label: 'Dependencies' },
            { id: 'config', label: 'App config' },
            {
              id: 'hash',
              label: 'Fingerprint',
              tone: 'accent',
              detail: 'Compare this value between builds',
            },
          ],
          edges: [
            { from: 'files', to: 'hash' },
            { from: 'packages', to: 'hash' },
            { from: 'config', to: 'hash' },
          ],
        },
        {
          kind: 'paragraph',
          text: 'Changing a color in a JavaScript component usually keeps the fingerprint stable. Installing a native drawing library can change it. An app can have many JavaScript revisions with the same fingerprint.',
        },
        {
          kind: 'callout',
          tone: 'tip',
          title: 'Read the result narrowly',
          text: 'A match suggests the same native capabilities. You still need to open the drawing canvas and check that the new colors work.',
        },
      ],
      sources: [
        {
          title: 'Expo Fingerprint',
          url: 'https://docs.expo.dev/versions/v59.0.0/sdk/fingerprint.md',
        },
        {
          title: 'Runtime versions and updates',
          url: 'https://docs.expo.dev/eas-update/runtime-versions.md',
        },
      ],
    },
    {
      slug: 'generate-a-baseline',
      title: 'Generate a baseline',
      summary: 'Run the same check before and after a small JavaScript edit.',
      minutes: 2,
      blocks: [
        {
          kind: 'paragraph',
          text: 'Pick one target for the experiment. Suppose the app has a `preview` build profile and you want to reuse an Android build. From the project root, generate its fingerprint.',
        },
        {
          kind: 'code',
          language: 'bash',
          title: 'Use the preview profile',
          code: `eas fingerprint:generate \\
  --platform android \\
  --build-profile preview`,
        },
        {
          kind: 'timeline',
          title: 'A controlled comparison',
          events: [
            { label: 'Before', detail: 'Save the resulting hash alongside the platform and profile.' },
            { label: 'Edit one thing', detail: 'Change the default brush color inside a component.' },
            { label: 'After', detail: 'Repeat the same command and compare the two hashes.' },
          ],
        },
        {
          kind: 'paragraph',
          text: 'The hashes should normally match. If they differ, inspect what else changed, including configuration derived from environment variables and installed dependencies.',
        },
        {
          kind: 'callout',
          tone: 'note',
          title: 'Choose one input',
          text: 'The CLI also accepts `--environment preview` when you want the environment directly. Use it in place of `--build-profile`.',
        },
      ],
      sources: [
        { title: 'EAS CLI reference', url: 'https://docs.expo.dev/eas/cli.md' },
        {
          title: 'Expo Fingerprint',
          url: 'https://docs.expo.dev/versions/v59.0.0/sdk/fingerprint.md',
        },
      ],
    },
    {
      slug: 'compare-results',
      title: 'Explain a changed fingerprint',
      summary: 'Compare a build and an update to find the input behind a mismatch.',
      minutes: 2,
      blocks: [
        {
          kind: 'paragraph',
          text: 'A preview build and a proposed update look identical on screen, but their fingerprints differ. A comparison lets you inspect the individual sources behind the final hash.',
        },
        {
          kind: 'code',
          language: 'bash',
          title: 'Choose two items interactively',
          code: 'eas fingerprint:compare',
        },
        {
          kind: 'tree',
          title: 'Example comparison',
          root: {
            label: 'Android preview',
            children: [
              { label: 'Added', detail: 'A native drawing module' },
              { label: 'Changed', detail: 'App configuration' },
              { label: 'Removed', detail: 'An old plugin' },
            ],
          },
          caption: 'A source can be added, changed or removed independently of the others.',
        },
        {
          kind: 'paragraph',
          text: 'Select the build and update for the same platform. Check whether their environments agree, then investigate the native module and plugin changes. A new drawing module needs a build that includes it.',
        },
        {
          kind: 'callout',
          tone: 'tip',
          title: 'Compare locally',
          text: 'To compare the current project against a saved fingerprint, pass that hash as the single argument to `eas fingerprint:compare`.',
        },
      ],
      sources: [
        { title: 'EAS CLI reference', url: 'https://docs.expo.dev/eas/cli.md' },
        {
          title: 'Expo Fingerprint',
          url: 'https://docs.expo.dev/versions/v59.0.0/sdk/fingerprint.md',
        },
        {
          title: 'Runtime versions and updates',
          url: 'https://docs.expo.dev/eas-update/runtime-versions.md',
        },
      ],
    },
    {
      slug: 'choose-a-runtime',
      title: 'Use fingerprints for updates',
      summary: 'Let native changes determine which builds can run an update.',
      minutes: 2,
      blocks: [
        {
          kind: 'paragraph',
          text: 'A drawing app adds native stylus support without changing its store version. If the runtime follows the app version, the old and new builds could claim the same capabilities. The **fingerprint policy** derives the runtime from project inputs instead.',
        },
        {
          kind: 'compare',
          title: 'Runtime policies',
          columns: ['appVersion', 'fingerprint'],
          rows: [
            { label: 'Value', cells: ['App version', 'Native hash'] },
            { label: 'Change', cells: ['Version bump', 'Input change'] },
            { label: 'Tradeoff', cells: ['Manual checks', 'More builds'] },
          ],
        },
        {
          kind: 'code',
          language: 'json',
          title: 'Runtime setting in app.json',
          code: `{
  "expo": {
    "runtimeVersion": {
      "policy": "fingerprint"
    }
  }
}`,
        },
        {
          kind: 'paragraph',
          text: 'Merge the setting into the existing configuration and create a preview build. Check its runtime against the next update for that platform. A native dependency change can move the update to a different runtime.',
        },
        {
          kind: 'callout',
          tone: 'warning',
          title: 'Plan the transition',
          text: 'Installed builds keep their original runtime. An update for the new runtime reaches builds with that matching value.',
        },
      ],
      sources: [
        {
          title: 'Runtime versions and updates',
          url: 'https://docs.expo.dev/eas-update/runtime-versions.md',
        },
        {
          title: 'Expo Fingerprint',
          url: 'https://docs.expo.dev/versions/v59.0.0/sdk/fingerprint.md',
        },
        { title: 'How Expo Update works', url: 'https://docs.expo.dev/eas-update/how-it-works.md' },
      ],
    },
    {
      slug: 'fingerprint-presets',
      title: 'Choose how much to track',
      summary: 'Understand the tradeoffs before changing the default preset.',
      minutes: 2,
      blocks: [
        {
          kind: 'paragraph',
          text: 'A version bump triggers a rebuild even though the drawing tools stayed the same. Check the fingerprint preset in `fingerprint.config.js` before changing which files the project tracks.',
        },
        {
          kind: 'compare',
          title: 'SDK 59 presets',
          columns: ['What it tracks', 'Best fit'],
          rows: [
            { label: 'balanced', cells: ['Default set', 'Start here'] },
            { label: 'strict', cells: ['Even versions', 'Extra checks'] },
            { label: 'relaxed', cells: ['Less identity', 'App variants'] },
          ],
        },
        {
          kind: 'paragraph',
          text: 'The `relaxed` preset also ignores app identity details such as icons and bundle identifiers. This can help when multiple variants share native code. Check which variant you are packaging separately.',
        },
        {
          kind: 'code',
          language: 'js',
          title: 'An explicit choice in fingerprint.config.js',
          code: `module.exports = {
  preset: 'strict',
}`,
        },
        {
          kind: 'callout',
          tone: 'tip',
          title: 'Try two changes',
          text: 'Compare fingerprints across a version bump and then across a native dependency change. Check that the results support the rebuild decisions you intend to make.',
        },
      ],
      sources: [
        {
          title: 'Expo Fingerprint',
          url: 'https://docs.expo.dev/versions/v59.0.0/sdk/fingerprint.md',
        },
        { title: 'EAS CLI reference', url: 'https://docs.expo.dev/eas/cli.md' },
      ],
    },
    {
      slug: 'plugin-changes',
      title: 'Investigate an unexpected match',
      summary: 'Catch native changes that a fingerprint can miss.',
      minutes: 2,
      blocks: [
        {
          kind: 'paragraph',
          text: 'An inline config plugin now writes a different native permission description, yet the fingerprint stayed the same. A raw function can be represented by its name, so its implementation may change without affecting the hash.',
        },
        {
          kind: 'sequence',
          title: 'Why a change can go unseen',
          actors: [{ id: 'config', label: 'App config' }, { id: 'fp', label: 'Fingerprint' }],
          messages: [
            { from: 'config', to: 'fp', label: 'Original function name' },
            { from: 'fp', to: 'config', label: 'First hash', reply: true },
            { from: 'config', to: 'fp', label: 'Same name, new body' },
            { from: 'fp', to: 'config', label: 'Same hash possible', reply: true },
          ],
        },
        {
          kind: 'list',
          style: 'number',
          items: [
            'Review changes to inline plugin functions and the native settings they write.',
            'Move the plugin into a separate local module and reference it from app configuration.',
            'Generate fingerprints again around a controlled plugin edit. Confirm the native change appears in a new build.',
          ],
        },
        {
          kind: 'callout',
          tone: 'warning',
          title: 'Trust the native requirement',
          text: 'If the new permission description must ship in the binary, make a full build. A matching fingerprint cannot change a file already installed on a device.',
        },
      ],
      sources: [
        {
          title: 'Expo Fingerprint',
          url: 'https://docs.expo.dev/versions/v59.0.0/sdk/fingerprint.md',
        },
        { title: 'EAS CLI reference', url: 'https://docs.expo.dev/eas/cli.md' },
        { title: 'Repack app', url: 'https://docs.expo.dev/build-reference/repack.md' },
      ],
    },
  ],
} satisfies Topic;
