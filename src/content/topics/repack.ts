import type { Topic } from '@/content/schema';

export default {
  slug: 'repack',
  title: 'Repack',
  symbol: 'shippingbox',
  summary: 'Make a new test install from an existing build when the native code still matches.',
  lessons: [
    {
      slug: 'which-delivery-path',
      title: 'When to repack an app',
      summary: 'Choose how to deliver JavaScript changes to a test device.',
      minutes: 1,
      blocks: [
        {
          kind: 'paragraph',
          text: 'A drawing canvas now remembers the last brush size. To test that behavior on a clean install, you want an app file with the fix already inside. **Repack** can put fresh JavaScript and assets into an existing build without compiling native code again.',
        },
        {
          kind: 'compare',
          title: 'Choose by the result you need',
          columns: ['Result', 'Best use'],
          rows: [
            { label: 'Repack', cells: ['App file', 'Fresh install'] },
            { label: 'Update', cells: ['Download', 'Installed app'] },
            { label: 'Build', cells: ['New binary', 'Native changes'] },
          ],
        },
        {
          kind: 'paragraph',
          text: 'Compare the source build’s fingerprint with the current project for the same platform. A match makes it a candidate for repacking. A new native brush engine, changed native plugin or SDK upgrade calls for a full build.',
        },
        {
          kind: 'callout',
          tone: 'note',
          title: 'For store releases',
          text: 'Use the complete build process for production submissions so signing and crash reports work correctly.',
        },
      ],
      sources: [
        { title: 'Repack app', url: 'https://docs.expo.dev/build-reference/repack.md' },
        {
          title: 'Expo Fingerprint',
          url: 'https://docs.expo.dev/versions/v59.0.0/sdk/fingerprint.md',
        },
        { title: 'Expo Update', url: 'https://docs.expo.dev/eas-update/introduction.md' },
      ],
    },
    {
      slug: 'choose-the-input',
      title: 'Pick a compatible app file',
      summary: 'Pair the right Android or iOS file with the intended test device.',
      minutes: 2,
      blocks: [
        {
          kind: 'paragraph',
          text: 'A successful build can still be the wrong starting point for a test. First check the target device, then find an existing build of this project with matching native code.',
        },
        {
          kind: 'tree',
          title: 'Supported inputs and outputs',
          root: {
            label: 'Source build',
            children: [
              { label: 'Android', children: [{ label: 'APK to APK', detail: 'Phone or emulator' }] },
              {
                label: 'iOS',
                children: [
                  { label: 'IPA to IPA', detail: 'Physical device' },
                  { label: '.app to .app', detail: 'Simulator' },
                ],
              },
            ],
          },
        },
        {
          kind: 'paragraph',
          text: 'Repack preserves the input format. If the only file available is an Android App Bundle, create an APK build first. If the test runs on an iOS Simulator, choose a simulator build.',
        },
        {
          kind: 'code',
          language: 'bash',
          title: 'Compare the source and current project',
          code: 'eas fingerprint:compare',
        },
        {
          kind: 'callout',
          tone: 'tip',
          title: 'Protect the baseline',
          text: 'Keep the original app file. Write each result to a distinct output path so you can reproduce a failure with the same starting build.',
        },
      ],
      sources: [
        { title: 'Repack app', url: 'https://docs.expo.dev/build-reference/repack.md' },
        { title: 'EAS CLI reference', url: 'https://docs.expo.dev/eas/cli.md' },
      ],
    },
    {
      slug: 'simulator-repack',
      title: 'Refresh a simulator build',
      summary: 'Put a JavaScript fix into an iOS Simulator app and check it on first launch.',
      minutes: 2,
      blocks: [
        {
          kind: 'paragraph',
          text: 'Start with a release build for the iOS Simulator named `Canvas.app` and a matching project fingerprint. Change the default brush width in JavaScript. Run the command from the project root with the original file in that directory.',
        },
        {
          kind: 'code',
          language: 'bash',
          title: 'Write a separate test app',
          code: `npx @expo/repack-app \\
  --platform ios \\
  --source-app Canvas.app \\
  --output WideBrush.app`,
        },
        {
          kind: 'timeline',
          title: 'From source to first stroke',
          events: [
            {
              label: 'Export',
              detail: 'The tool creates a new JavaScript bundle and its assets from the current project.',
            },
            {
              label: 'Repackage',
              detail: 'It combines those files with the existing native code in WideBrush.app.',
            },
            {
              label: 'Verify',
              detail: 'Install the output on a clean simulator and draw a line before changing any settings.',
            },
          ],
        },
        {
          kind: 'callout',
          tone: 'note',
          title: 'Why use a simulator?',
          text: 'A simulator `.app` needs no device signing. A physical iPhone requires a signed IPA. Repack supports development and ad hoc signing for iOS.',
        },
      ],
      sources: [{ title: 'Repack app', url: 'https://docs.expo.dev/build-reference/repack.md' }],
    },
    {
      slug: 'bundle-only',
      title: 'Control what gets replaced',
      summary: 'Keep the original app metadata during a JavaScript experiment.',
      minutes: 2,
      blocks: [
        {
          kind: 'paragraph',
          text: 'Suppose the experiment changes only how the brush smooths a line. You want to keep the original app name and version visible while testing the new code. Use `--js-bundle-only` for that narrower change.',
        },
        {
          kind: 'compare',
          title: 'What the tool rewrites',
          columns: ['Default', 'Bundle only'],
          rows: [
            { label: 'JavaScript', cells: ['Replace', 'Replace'] },
            { label: 'App name', cells: ['Refresh', 'Preserve'] },
            { label: 'Version', cells: ['Refresh', 'Preserve'] },
          ],
        },
        {
          kind: 'code',
          language: 'bash',
          title: 'Prepare an Android package',
          code: `npx @expo/repack-app \\
  --platform android \\
  --source-app Canvas.apk \\
  --js-bundle-only \\
  --output Smoothing.apk`,
        },
        {
          kind: 'callout',
          tone: 'warning',
          title: 'This APK is unsigned',
          text: 'The example leaves out signing options. Sign the package with the appropriate Android credentials before installing it on a device, or use a configured Expo Workflows repack job.',
        },
        {
          kind: 'paragraph',
          text: 'If the base build normally reads from a development server, check `--embed-bundle-assets` to force a fresh bundle and assets into the package.',
        },
      ],
      sources: [
        { title: 'Repack app', url: 'https://docs.expo.dev/build-reference/repack.md' },
        {
          title: 'Pre-packaged jobs in Expo Workflows',
          url: 'https://docs.expo.dev/eas/workflows/pre-packaged-jobs.md',
        },
      ],
    },
    {
      slug: 'repack-in-workflows',
      title: 'Reuse a build in Workflows',
      summary: 'Let a fingerprint match decide when a preview needs native compilation.',
      minutes: 3,
      blocks: [
        {
          kind: 'paragraph',
          text: 'For projects that generate native directories with Continuous Native Generation, the `fingerprint` job can calculate an Android hash. Use the same Expo environment as the preview build. Then ask `get-build` for an Android preview with that hash.',
        },
        {
          kind: 'flow',
          title: 'A preview run',
          nodes: [
            { id: 'fp', label: 'Fingerprint', tone: 'neutral', detail: 'Preview environment' },
            {
              id: 'find',
              label: 'Find matching build',
              tone: 'accent',
              detail: 'Filter by platform and profile',
            },
            { id: 'pack', label: 'Repack', tone: 'success', detail: 'Build found' },
            { id: 'build', label: 'Full build', tone: 'neutral', detail: 'No match' },
          ],
          edges: [{ from: 'fp', to: 'find' }, { from: 'find', to: 'pack' }, { from: 'find', to: 'build' }],
        },
        {
          kind: 'paragraph',
          text: 'Suppose the lookup job is called `base`. After it succeeds, a nonempty `build_id` identifies the compatible file. This job goes under `jobs` alongside `base`.',
        },
        {
          kind: 'code',
          language: 'yaml',
          title: 'Only run when a match exists',
          code: `refresh:
  needs: [base]
  if: \${{ needs.base.outputs.build_id }}
  type: repack
  params:
    build_id: \${{ needs.base.outputs.build_id }}
    profile: preview`,
        },
        {
          kind: 'callout',
          tone: 'tip',
          title: 'Cover the other path',
          text: 'Add a build job with the opposite condition for a missing match. If a matching build might still be compiling, set `wait_for_in_progress` to true on the lookup to avoid repeating that work.',
        },
      ],
      sources: [
        { title: 'Repack app', url: 'https://docs.expo.dev/build-reference/repack.md' },
        {
          title: 'Pre-packaged jobs in Expo Workflows',
          url: 'https://docs.expo.dev/eas/workflows/pre-packaged-jobs.md',
        },
        {
          title: 'Create preview builds for pull requests with Expo Workflows',
          url: 'https://docs.expo.dev/tutorial/cicd/preview-builds.md',
        },
      ],
    },
  ],
} satisfies Topic;
