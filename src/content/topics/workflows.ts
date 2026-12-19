import type { Topic } from '@/content/schema';

export default {
  slug: 'workflows',
  title: 'Expo Workflows',
  symbol: 'point.3.connected.trianglepath.dotted',
  summary: 'Run project checks, build and test the same app, and retry failed jobs without repeating work.',
  lessons: [
    {
      slug: 'first-workflow',
      title: 'Run a first workflow',
      summary: 'Check that a cloud job can read the project files you expect.',
      minutes: 2,
      blocks: [
        {
          kind: 'paragraph',
          text: 'An **Expo Workflows** file describes jobs in YAML. A run is one execution of those jobs. Start in a linked Expo project with EAS CLI installed and signed in. This small job verifies that the project includes `package.json`.',
        },
        {
          kind: 'tree',
          title: 'Place the file in the project',
          root: {
            label: 'Project',
            children: [
              { label: 'package.json' },
              {
                label: '.eas',
                children: [{ label: 'workflows', children: [{ label: 'inspect.yml' }] }],
              },
            ],
          },
        },
        {
          kind: 'code',
          language: 'yaml',
          title: '.eas/workflows/inspect.yml',
          code: `name: Inspect project
jobs:
  inspect:
    steps:
      - uses: eas/checkout
      - run: test -f package.json`,
        },
        {
          kind: 'code',
          language: 'bash',
          title: 'Validate, then run',
          code: `eas workflow:validate .eas/workflows/inspect.yml
eas workflow:run .eas/workflows/inspect.yml --wait`,
        },
        {
          kind: 'paragraph',
          text: 'The first command checks the workflow definition. The second uploads local project files by default and starts a cloud run. Open the run in the dashboard and check that both steps succeeded.',
        },
        {
          kind: 'callout',
          tone: 'note',
          title: 'Manual runs',
          text: 'A file without an `on` section can still run from the CLI. Launching jobs uses your project’s compute allowance.',
        },
      ],
      sources: [
        {
          title: 'Get started with Expo Workflows',
          url: 'https://docs.expo.dev/eas/workflows/get-started.md',
        },
        { title: 'Syntax for Expo Workflows', url: 'https://docs.expo.dev/eas/workflows/syntax.md' },
        {
          title: 'Troubleshoot Expo Workflows',
          url: 'https://docs.expo.dev/eas/workflows/troubleshooting.md',
        },
        {
          title: 'Manage workflow runs in Expo Workflows',
          url: 'https://docs.expo.dev/eas/workflows/manage-workflow-runs.md',
        },
      ],
    },
    {
      slug: 'pull-request-trigger',
      title: 'Check pull requests',
      summary: 'Start a run when changes target a particular branch.',
      minutes: 2,
      blocks: [
        {
          kind: 'paragraph',
          text: 'To check each proposed change before it reaches `main`, link the GitHub repository in the Expo project settings. Put this trigger at the top level of the workflow file, alongside `jobs`.',
        },
        {
          kind: 'code',
          language: 'yaml',
          title: 'Filter by the destination branch',
          code: `on:
  pull_request:
    branches: [main]
    types: [opened, synchronize]`,
        },
        {
          kind: 'compare',
          title: 'Which events start this workflow?',
          columns: ['Target', 'Run'],
          rows: [
            { label: 'Open request', cells: ['main', 'Yes'] },
            { label: 'Push to request', cells: ['main', 'Yes'] },
            { label: 'Open request', cells: ['next', 'No'] },
            { label: 'Reopen request', cells: ['main', 'No'] },
          ],
        },
        {
          kind: 'paragraph',
          text: '`synchronize` covers new commits on the pull request branch. This filter explicitly omits `reopened`. Add that event if reopening should repeat the checks.',
        },
        {
          kind: 'callout',
          tone: 'tip',
          title: 'If nothing starts',
          text: 'Check the target branch, event type and repository link. Pull requests from forks do not trigger these runs. For eligible requests, Expo reads the code and workflow from the pull request’s head commit.',
        },
      ],
      sources: [
        { title: 'Syntax for Expo Workflows', url: 'https://docs.expo.dev/eas/workflows/syntax.md' },
        {
          title: 'Get started with Expo Workflows',
          url: 'https://docs.expo.dev/eas/workflows/get-started.md',
        },
        {
          title: 'Troubleshoot Expo Workflows',
          url: 'https://docs.expo.dev/eas/workflows/troubleshooting.md',
        },
      ],
    },
    {
      slug: 'custom-checks',
      title: 'Order the steps in a job',
      summary: 'Prepare a worker before running type checks and lint.',
      minutes: 2,
      blocks: [
        {
          kind: 'paragraph',
          text: 'A custom job starts with an empty working directory. If the first step runs a package script, it can fail before reading any application code. Start by checking out the project, then install its dependencies.',
        },
        {
          kind: 'buildup',
          title: 'Prepare an npm project',
          frames: [
            {
              caption: 'Make the project files available.',
              diagram: { nodes: [{ id: 'files', label: 'Check out project', tone: 'accent' }], edges: [] },
            },
            {
              caption: 'Use the lockfile to install dependencies.',
              diagram: {
                nodes: [
                  { id: 'files', label: 'Check out project', tone: 'accent' },
                  { id: 'deps', label: 'Install packages', tone: 'neutral' },
                ],
                edges: [{ from: 'files', to: 'deps' }],
              },
            },
            {
              caption: 'Run the checks in order on the same worker.',
              diagram: {
                nodes: [
                  { id: 'files', label: 'Check out project', tone: 'accent' },
                  { id: 'deps', label: 'Install packages', tone: 'neutral' },
                  { id: 'ts', label: 'Check types', tone: 'success' },
                  { id: 'lint', label: 'Run lint', tone: 'success' },
                ],
                edges: [
                  { from: 'files', to: 'deps' },
                  { from: 'deps', to: 'ts' },
                  { from: 'ts', to: 'lint' },
                ],
              },
            },
          ],
        },
        {
          kind: 'code',
          language: 'yaml',
          title: 'A job under jobs',
          code: `quality:
  steps:
    - uses: eas/checkout
    - uses: eas/install_node_modules
    - run: npm run typecheck
    - run: npm run lint`,
        },
        {
          kind: 'paragraph',
          text: 'Confirm both script names exist in `package.json`. Each command gets its own log step, so a failing run tells you whether installation, type checking or lint failed.',
        },
        {
          kind: 'callout',
          tone: 'tip',
          title: 'When a step cannot find a file',
          text: 'Look at checkout order and the working directory first. In a project with multiple apps, check the path to the app’s package file.',
        },
      ],
      sources: [
        { title: 'Syntax for Expo Workflows', url: 'https://docs.expo.dev/eas/workflows/syntax.md' },
        {
          title: 'Troubleshoot Expo Workflows',
          url: 'https://docs.expo.dev/eas/workflows/troubleshooting.md',
        },
      ],
    },
    {
      slug: 'job-dependencies',
      title: 'Connect jobs with needs and after',
      summary: 'Block a build on successful checks and still report a failure.',
      minutes: 2,
      blocks: [
        {
          kind: 'paragraph',
          text: 'Suppose the `quality` job checks types and lint. A preview build should wait for a pass. A separate job that records the check result should run even when a check fails.',
        },
        {
          kind: 'flow',
          title: 'When a check fails',
          nodes: [
            { id: 'q', label: 'quality', tone: 'danger', detail: 'Type error' },
            { id: 'a', label: 'preview', tone: 'warning', detail: 'Skipped' },
            { id: 'b', label: 'report', tone: 'success', detail: 'Records result' },
          ],
          edges: [{ from: 'q', to: 'a', label: 'needs' }, { from: 'q', to: 'b', label: 'after' }],
        },
        {
          kind: 'code',
          language: 'yaml',
          title: 'Add beside the quality job',
          code: `preview:
  needs: [quality]
  type: build
  params:
    platform: android
    profile: preview
report:
  after: [quality]
  steps:
    - run: echo "\${{ after.quality.status }}"`,
        },
        {
          kind: 'paragraph',
          text: '`needs` requires success. `after` waits for completion and exposes the outcome. An `if` condition can skip a job entirely. A skipped job also fails to satisfy a downstream `needs` dependency.',
        },
        {
          kind: 'callout',
          tone: 'note',
          title: 'Build prerequisites',
          text: 'Check that `preview` exists in `eas.json` and Android signing is configured before running the build.',
        },
      ],
      sources: [
        { title: 'Syntax for Expo Workflows', url: 'https://docs.expo.dev/eas/workflows/syntax.md' },
        {
          title: 'Pre-packaged jobs in Expo Workflows',
          url: 'https://docs.expo.dev/eas/workflows/pre-packaged-jobs.md',
        },
      ],
    },
    {
      slug: 'test-the-build',
      title: 'Test the build from this run',
      summary: 'Pass the output of a build job directly to a Maestro test.',
      minutes: 2,
      blocks: [
        {
          kind: 'paragraph',
          text: 'Two preview builds might finish minutes apart. Use the build ID produced by this run so the test opens exactly the app it was meant to check. For Android, configure the preview job to create an emulator-compatible APK.',
        },
        {
          kind: 'sequence',
          title: 'How the test gets its app',
          actors: [
            { id: 'build', label: 'preview' },
            { id: 'test', label: 'smoke' },
            { id: 'device', label: 'Emulator' },
          ],
          messages: [
            { from: 'build', to: 'test', label: 'Return build ID' },
            { from: 'test', to: 'device', label: 'Install that APK' },
            { from: 'test', to: 'device', label: 'Run canvas flow' },
            { from: 'device', to: 'test', label: 'Test result', reply: true },
          ],
        },
        {
          kind: 'code',
          language: 'yaml',
          title: 'Add under jobs beside preview',
          code: `smoke:
  needs: [preview]
  type: maestro
  runs_on: linux-medium-nested-virtualization
  params:
    build_id: \${{ needs.preview.outputs.build_id }}
    flow_path: .maestro/canvas.yml`,
        },
        {
          kind: 'paragraph',
          text: 'The `preview` job must be a build job. Put an existing Maestro flow at the path shown. For a drawing app, a useful first test opens a blank canvas and checks that the brush control is visible.',
        },
        {
          kind: 'callout',
          tone: 'note',
          title: 'Runner choice',
          text: 'Android Emulator tests require a worker with nested virtualization. The built-in Maestro job is currently in alpha.',
        },
      ],
      sources: [
        {
          title: 'Pre-packaged jobs in Expo Workflows',
          url: 'https://docs.expo.dev/eas/workflows/pre-packaged-jobs.md',
        },
        { title: 'Syntax for Expo Workflows', url: 'https://docs.expo.dev/eas/workflows/syntax.md' },
      ],
    },
    {
      slug: 'limit-concurrent-runs',
      title: 'Cancel outdated checks',
      summary: 'Keep rapid pushes to one branch from repeating stale checks.',
      minutes: 2,
      blocks: [
        {
          kind: 'paragraph',
          text: 'Three quick pushes can start three checks on the same branch. If only the newest result matters, use `concurrency` to group runs and let a new run cancel unfinished work in its group.',
        },
        {
          kind: 'code',
          language: 'yaml',
          title: 'Top level of a push workflow',
          code: `on:
  push:
    branches: [main, next]
concurrency:
  group: check-\${{ workflow.filename }}-\${{ github.ref }}
  cancel_in_progress: true`,
        },
        {
          kind: 'timeline',
          title: 'Two branches, three pushes',
          events: [
            { label: 'First push to next', detail: 'The check starts for the next branch.' },
            {
              label: 'Another push to next',
              detail: 'The newer run cancels unfinished work in the same group.',
            },
            { label: 'Push to main', detail: 'A different branch gives this run its own group.' },
          ],
        },
        {
          kind: 'callout',
          tone: 'tip',
          title: 'Choose the group carefully',
          text: 'Runs in different workflow files can share a group within the same project. Including the filename keeps unrelated checks separate. For a deployment that must finish, leave cancellation disabled.',
        },
      ],
      sources: [
        { title: 'Syntax for Expo Workflows', url: 'https://docs.expo.dev/eas/workflows/syntax.md' },
        {
          title: 'Manage workflow runs in Expo Workflows',
          url: 'https://docs.expo.dev/eas/workflows/manage-workflow-runs.md',
        },
      ],
    },
    {
      slug: 'reuse-jobs',
      title: 'Share a workflow across files',
      summary: 'Call a common preview build with an explicit input.',
      minutes: 3,
      blocks: [
        {
          kind: 'paragraph',
          text: 'A manual test and a pull request check both need an Android preview. Put the build in a reusable file. A job in another workflow can call it and wait for the result.',
        },
        {
          kind: 'tree',
          title: 'One shared job definition',
          root: {
            label: '.eas/workflows',
            children: [
              { label: 'manual.yml', detail: 'Calls the shared file' },
              { label: 'review.yml', detail: 'Calls the shared file' },
              { label: 'android.yml', detail: 'Defines the build' },
            ],
          },
        },
        {
          kind: 'code',
          language: 'yaml',
          title: '.eas/workflows/android.yml',
          code: `on:
  workflow_call:
    inputs:
      variant:
        type: string
        required: true
jobs:
  package_app:
    type: build
    params:
      platform: android
      profile: \${{ inputs.variant }}`,
        },
        {
          kind: 'code',
          language: 'yaml',
          title: 'A caller in manual.yml',
          code: `jobs:
  prepare:
    uses: ./.eas/workflows/android.yml
    with:
      variant: preview`,
        },
        {
          kind: 'paragraph',
          text: 'The called workflow reads `preview` as `inputs.variant`, so the matching build profile must exist. The caller waits and receives the status of the called run.',
        },
        {
          kind: 'callout',
          tone: 'note',
          title: 'What carries over?',
          text: 'Both runs use the same source revision. The called workflow gets its own inputs and reads environment variables from its own jobs. Configure the environment there.',
        },
      ],
      sources: [
        {
          title: 'Reusable workflows in Expo Workflows',
          url: 'https://docs.expo.dev/eas/workflows/reusable-workflows.md',
        },
        { title: 'Syntax for Expo Workflows', url: 'https://docs.expo.dev/eas/workflows/syntax.md' },
        {
          title: 'Pre-packaged jobs in Expo Workflows',
          url: 'https://docs.expo.dev/eas/workflows/pre-packaged-jobs.md',
        },
      ],
    },
    {
      slug: 'retry-a-failure',
      title: 'Recover a failed workflow',
      summary: 'Decide when to reuse a successful build and when to start a fresh run.',
      minutes: 2,
      blocks: [
        {
          kind: 'paragraph',
          text: 'The Android build passed, then the emulator test stopped during setup. Open the failed run and inspect the first failed step. A temporary error and a bad file path require different responses.',
        },
        {
          kind: 'code',
          language: 'bash',
          title: 'Select a recent run and inspect its logs',
          code: `eas workflow:view
eas workflow:logs`,
        },
        {
          kind: 'compare',
          title: 'Choose a recovery',
          columns: ['Action', 'Build'],
          rows: [
            { label: 'Temporary error', cells: ['Retry failures', 'Reuse'] },
            { label: 'Suspect build', cells: ['Retry all jobs', 'Rebuild'] },
            { label: 'Edited files', cells: ['Start new run', 'New source'] },
          ],
        },
        {
          kind: 'list',
          style: 'number',
          items: [
            'For a temporary issue, choose **Re-run workflow** and **Re-run from failed jobs** in the dashboard. The new run reuses successful outputs, including the build ID.',
            'If the original build itself looks wrong, use **Re-run all jobs** to recreate it from the same source.',
            'If you corrected the test path or edited the workflow, start a fresh run with the corrected files.',
          ],
        },
        {
          kind: 'callout',
          tone: 'tip',
          title: 'Check what is retained',
          text: 'Re-run options depend on the original source and artifacts still being available. When those options disappear, start a new run.',
        },
      ],
      sources: [
        {
          title: 'Manage workflow runs in Expo Workflows',
          url: 'https://docs.expo.dev/eas/workflows/manage-workflow-runs.md',
        },
        {
          title: 'Troubleshoot Expo Workflows',
          url: 'https://docs.expo.dev/eas/workflows/troubleshooting.md',
        },
        { title: 'EAS CLI reference', url: 'https://docs.expo.dev/eas/cli.md' },
      ],
    },
  ],
} satisfies Topic;
