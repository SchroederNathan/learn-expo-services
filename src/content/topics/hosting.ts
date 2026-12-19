import type { Topic } from '@/content/schema';

const hosting: Topic = {
  slug: 'hosting',
  title: 'Expo Hosting',
  symbol: 'globe',
  summary: 'Export a web app, share a preview, and choose the version visitors see.',
  lessons: [
    {
      slug: 'choose-web-output',
      title: 'Choose a web output',
      summary: 'Match the exported files to the pages and endpoints your app needs.',
      minutes: 2,
      blocks: [
        { kind: 'paragraph', text: '**Expo Hosting** publishes the web version of an Expo Router project. Imagine a field guide with an index, a page for each plant, and an optional search endpoint. The pages you want determine the value of `expo.web.output` in your app config.' },
        {
          kind: 'compare', title: 'Three ways to publish the guide', columns: ['Export', 'Example'],
          rows: [
            { label: 'single', cells: ['One HTML entry point', 'An interactive plant finder'] },
            { label: 'static', cells: ['HTML for generated pages', 'A collection of plant profiles'] },
            { label: 'server', cells: ['Pages and server logic', 'Profiles with a search API'] },
          ],
        },
        { kind: 'paragraph', text: 'When you add an Expo Router API route, select **server** so the export includes code that can respond to requests. A static profile can still live alongside that endpoint.' },
        { kind: 'code', title: 'An app config with API routes', language: 'json', code: '{\n  "expo": {\n    "web": { "output": "server" }\n  }\n}' },
        { kind: 'callout', tone: 'tip', text: 'Ask which pages you can prepare in advance and which requests need an answer at the time someone visits.' },
      ],
      sources: [{ title: 'Introduction to Expo Hosting', url: 'https://docs.expo.dev/eas/hosting/introduction.md' }],
    },
    {
      slug: 'share-a-preview',
      title: 'Share a web preview',
      summary: 'See what happens between a local edit and a link you can share.',
      minutes: 2,
      blocks: [
        { kind: 'paragraph', text: 'Suppose you corrected a caption on a plant profile. **Export** collects the current web app in a local directory. **Deploy** publishes that export so a reviewer can check the caption on another device.' },
        {
          kind: 'buildup', title: 'Follow the caption',
          frames: [
            { caption: 'Save the edit in your project.', diagram: {
              nodes: [{ id: 'edit', label: 'Edited profile', symbol: 'pencil' }], edges: [],
            } },
            { caption: 'Run a web export to write the current version to dist.', diagram: {
              nodes: [{ id: 'edit', label: 'Edited profile', symbol: 'pencil' }, { id: 'dist', label: 'Local dist folder', symbol: 'folder' }],
              edges: [{ from: 'edit', to: 'dist', label: 'Export' }],
            } },
            { caption: 'Deploy that directory and open the preview URL printed by the CLI.', diagram: {
              nodes: [{ id: 'edit', label: 'Edited profile', symbol: 'pencil' }, { id: 'dist', label: 'Local dist folder', symbol: 'folder' }, { id: 'url', label: 'Web preview', symbol: 'globe', tone: 'accent' }],
              edges: [{ from: 'edit', to: 'dist', label: 'Export' }, { from: 'dist', to: 'url', label: 'Deploy' }],
            } },
          ],
        },
        { kind: 'paragraph', text: 'For a project you want to publish, sign in to your Expo account and run these commands from the project directory. The second command uploads your export. On the first deploy, the CLI can ask you to choose a preview subdomain.' },
        { kind: 'code', language: 'bash', title: 'Export and publish a preview', code: 'npx expo export --platform web\nnpx eas-cli@latest deploy' },
        { kind: 'callout', tone: 'warning', text: 'Treat preview links as shareable. Use sample content and review the exported files before you upload them.' },
      ],
      sources: [{ title: 'Deploy your first web app', url: 'https://docs.expo.dev/eas/hosting/get-started.md' }],
    },
    {
      slug: 'review-and-promote',
      title: 'Give reviewers a stable link',
      summary: 'Use a deployment URL for one version and an alias for a moving target.',
      minutes: 2,
      blocks: [
        { kind: 'paragraph', text: 'A deployment has a unique URL that keeps identifying the same version. An **alias** gives you a reusable address that can point to different deployments over time.' },
        {
          kind: 'timeline', title: 'A review in two rounds', events: [
            { label: 'First preview', detail: 'Point the review alias at version A. Save the unique URL to reproduce any feedback.' },
            { label: 'Revised preview', detail: 'Export and deploy version B with the same alias. Reviewers can reopen their bookmark to see B.' },
            { label: 'Approval', detail: 'Promote the approved deployment by its ID. Production now serves the version the reviewers saw.' },
          ],
        },
        { kind: 'code', title: 'Publish a fresh export to a review alias', language: 'bash', code: 'npx eas-cli@latest deploy --alias review' },
        { kind: 'paragraph', text: 'If a bug report says only “the review link,” ask when the reporter opened it. The unique deployment URL removes that ambiguity. Keep that URL with the report even after moving the alias.' },
      ],
      sources: [{ title: 'Deployments, aliases and promotion', url: 'https://docs.expo.dev/eas/hosting/deployments-and-aliases.md' }],
    },
    {
      slug: 'connect-a-domain',
      title: 'Connect a domain you own',
      summary: 'Understand the purpose of each DNS record in a production setup.',
      minutes: 2,
      blocks: [
        { kind: 'paragraph', text: 'A custom domain gives the guide a familiar address. Expo Hosting connects that address to the project’s production deployment. Promote a version and check it on the default production URL first.' },
        {
          kind: 'tree', title: 'Records at your DNS provider',
          root: {
            label: 'Your domain', symbol: 'globe', children: [
              { label: 'Ownership verification', detail: 'Shows that you control the domain.' },
              { label: 'Certificate validation', detail: 'Lets the certificate issuer verify the domain.' },
              { label: 'Routing record', detail: 'Directs requests to Hosting.' },
            ],
          },
        },
        { kind: 'paragraph', text: 'Copy the records shown for your own domain from the Hosting dashboard. A provider might expect only the first part of a record name and append the domain for you. Check the full name it saves before waiting for verification.' },
        { kind: 'callout', tone: 'note', text: 'Once connected, the domain follows production. Publishing a new preview leaves visitors on the existing production version.' },
      ],
      sources: [{ title: 'Custom domains', url: 'https://docs.expo.dev/eas/hosting/custom-domain.md' }],
    },
    {
      slug: 'check-a-web-request',
      title: 'Investigate a missing result',
      summary: 'Use requests, logs and crash details to narrow down an API route problem.',
      minutes: 2,
      blocks: [
        { kind: 'paragraph', text: 'The plant guide loads, but a search returns no results. Start by reproducing the search on the exact deployment that showed the problem. Look for the matching route and time in the Hosting dashboard.' },
        {
          kind: 'flow', title: 'Pick the next check',
          nodes: [
            { id: 'start', label: 'Search request', symbol: 'magnifyingglass', tone: 'accent' },
            { id: 'ok', label: 'Success status', detail: 'Check the response data and how the page displays it.' },
            { id: 'error', label: 'Error status', detail: 'Check the deployment logs and any recorded crashes.' },
          ],
          edges: [{ from: 'start', to: 'ok', label: '2xx' }, { from: 'start', to: 'error', label: '4xx or 5xx' }],
        },
        { kind: 'paragraph', text: 'A route can return a valid empty list. An uncaught exception that prevents a response appears as a crash. For an old result, check the response cache policy and compare its freshness period with the time of your edit.' },
        { kind: 'callout', tone: 'warning', text: 'Keep diagnostic messages short and free of personal data. On busy deployments some requests can be sampled, so one missing entry is inconclusive.' },
      ],
      sources: [
        { title: 'Inspect API routes', url: 'https://docs.expo.dev/eas/hosting/api-routes.md' },
        { title: 'Caching on Expo Hosting', url: 'https://docs.expo.dev/eas/hosting/reference/caching.md' },
      ],
    },
  ],
};

export default hosting;
