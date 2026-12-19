import type { Topic } from '@/content/schema';

export default {
  slug: 'submit-and-stores',
  title: 'Expo Submit and stores',
  symbol: 'square.and.arrow.up',
  summary: 'Upload a signed build, reach testers and prepare a store listing for review.',
  lessons: [
    {
      slug: 'follow-an-upload',
      title: 'Where does a submission go?',
      summary: 'Trace the file from Expo Build to a store console and check its status.',
      minutes: 1,
      blocks: [
        {
          kind: 'paragraph',
          text: 'A successful build means the file is ready. A successful submission means Expo Submit delivered it to a store. Whether anyone can install it depends on the store, the selected audience and the release settings.',
        },
        {
          kind: 'flow',
          title: 'One submission per platform',
          nodes: [
            { id: 'build', label: 'Signed store build' },
            { id: 'send', label: 'Expo Submit', tone: 'accent' },
            { id: 'android', label: 'Play Console', detail: 'Android .aab' },
            { id: 'ios', label: 'App Store Connect', detail: 'iOS .ipa' },
          ],
          edges: [
            { from: 'build', to: 'send' },
            { from: 'send', to: 'android' },
            { from: 'send', to: 'ios' },
          ],
        },
        {
          kind: 'paragraph',
          text: 'Open **Submissions** in the Expo dashboard. Find the upload for your platform and note its version and build number. Match those values in Play Console or App Store Connect before inviting testers.',
        },
        {
          kind: 'callout',
          tone: 'tip',
          text: 'If an iOS upload succeeded but the build is missing in TestFlight, check Apple’s processing status before uploading again. Google Play releases go to the track selected for that submission.',
        },
      ],
      sources: [
        { title: 'Submit to app stores', url: 'https://docs.expo.dev/deploy/submit-to-app-stores.md' },
      ],
    },
    {
      slug: 'first-google-play-release',
      title: 'Start an internal Google Play test',
      summary: 'Prepare a new app in Play Console and send its first bundle from EAS CLI.',
      minutes: 2,
      blocks: [
        {
          kind: 'paragraph',
          text: 'For a first test through Google Play, create the app in Play Console using a Google Play Developer account. Expo Submit can create the first internal release directly. A manual upload is optional.',
        },
        {
          kind: 'timeline',
          title: 'Before the first upload',
          events: [
            { label: 'Create the app', detail: 'Choose a name, default language, app type and price setting in Play Console.' },
            { label: 'Check the package', detail: 'Review `android.package` in the app config. This identifies your Android app on Google Play.' },
            { label: 'Set up store access', detail: 'Give a Google service account permission to submit the app. Assign its key under Expo Submit in the project credentials.' },
            { label: 'Choose testers', detail: 'In Play Console, open Internal testing and save a tester list.' },
          ],
        },
        {
          kind: 'code',
          language: 'bash',
          title: 'With the default profiles',
          code: 'eas build --platform android --profile production\neas submit --platform android',
        },
        {
          kind: 'paragraph',
          text: 'Choose the completed Android App Bundle when prompted. Confirm the destination is the **internal** track. Check the release in Play Console and share the testing link with the selected testers once it is available.',
        },
        {
          kind: 'callout',
          tone: 'note',
          text: 'Expo Build’s internal distribution gives you an APK to install directly. A Play internal test uses a store build and delivers it through Google Play.',
        },
      ],
      sources: [
        { title: 'Submit an Android app', url: 'https://docs.expo.dev/submit/android.md' },
        { title: 'Set up the first Play release', url: 'https://docs.expo.dev/submit/android-manual.md' },
        { title: 'First submissions', url: 'https://docs.expo.dev/deploy/submit-to-app-stores.md' },
      ],
    },
    {
      slug: 'save-a-play-draft',
      title: 'Upload a draft to Google Play',
      summary: 'Use a submit profile to choose the audience and pause before rollout.',
      minutes: 2,
      blocks: [
        {
          kind: 'paragraph',
          text: 'Suppose the timer build is ready but the release notes still need editing. A submission profile can upload the bundle now and leave the release as a draft for you to finish in Play Console.',
        },
        {
          kind: 'code',
          language: 'json',
          title: 'Merge into eas.json',
          code: `{
  "submit": {
    "test-draft": {
      "android": {
        "track": "internal",
        "releaseStatus": "draft"
      }
    }
  }
}`,
        },
        {
          kind: 'tree',
          title: 'Read the profile',
          root: {
            label: 'submit.test-draft.android',
            children: [
              { label: 'track', detail: 'Which audience? Internal testers.' },
              { label: 'releaseStatus', detail: 'When can they install? After you release the draft.' },
            ],
          },
        },
        {
          kind: 'code',
          language: 'bash',
          title: 'Select an existing production bundle',
          code: 'eas submit --platform android --profile test-draft',
        },
        {
          kind: 'callout',
          tone: 'tip',
          text: 'Check the version code and draft status in Play Console. Complete the notes and review the tester list before starting the rollout. For a wider release, finish the required store setup tasks first.',
        },
      ],
      sources: [
        { title: 'Configure Expo Submit', url: 'https://docs.expo.dev/submit/eas-json.md' },
        { title: 'Submission settings', url: 'https://docs.expo.dev/eas/json.md' },
        { title: 'Draft releases', url: 'https://docs.expo.dev/deploy/submit-to-app-stores.md' },
      ],
    },
    {
      slug: 'upload-to-apple',
      title: 'Upload an iOS build to Apple',
      summary: 'Check the app identity and find the processed build in App Store Connect.',
      minutes: 2,
      blocks: [
        {
          kind: 'paragraph',
          text: 'To test through Apple, use a paid Apple Developer Program account and a store-signed IPA. Check `ios.bundleIdentifier` in the app config. For an existing app it must match the app record on the intended Apple team.',
        },
        {
          kind: 'compare',
          title: 'Two identifiers to recognize',
          columns: ['Bundle identifier', 'Apple ID of the app'],
          rows: [
            { label: 'Form', cells: ['Dotted name', 'Number'] },
            { label: 'Used in', cells: ['App config', 'Submit profile'] },
            { label: 'Field', cells: ['bundleIdentifier', 'ascAppId'] },
          ],
        },
        {
          kind: 'code',
          language: 'bash',
          code: 'eas build --platform ios --profile production\neas submit --platform ios',
        },
        {
          kind: 'paragraph',
          text: 'Select the completed production build and follow the Apple sign-in prompts. For a new app, EAS CLI can create the record. For an existing one, find its numeric Apple ID under **App Information** and use it as `ascAppId` in a saved submit profile.',
        },
        {
          kind: 'callout',
          tone: 'note',
          text: 'After Apple processes the file, open TestFlight and verify the build number. To release publicly, complete the listing and screenshots, select that build for the version and submit it for App Review.',
        },
      ],
      sources: [
        { title: 'Submit an iOS app', url: 'https://docs.expo.dev/submit/ios.md' },
        { title: 'App Store release steps', url: 'https://docs.expo.dev/deploy/submit-to-app-stores.md' },
      ],
    },
    {
      slug: 'testflight-groups',
      title: 'Invite the right TestFlight group',
      summary: 'Decide who can test now and when Apple needs to review a beta.',
      minutes: 2,
      blocks: [
        {
          kind: 'paragraph',
          text: 'You want feedback on the timer’s pause button. If the testers already have eligible App Store Connect roles, use an internal group. To invite people outside the team, prepare an external group.',
        },
        {
          kind: 'compare',
          title: 'TestFlight groups',
          columns: ['Internal', 'External'],
          rows: [
            { label: 'Audience', cells: ['Team members', 'Other testers'] },
            { label: 'First build', cells: ['After processing', 'After beta review'] },
            { label: 'Invites', cells: ['Email', 'Email or link'] },
          ],
        },
        {
          kind: 'paragraph',
          text: 'For the next upload to an existing internal group called **Timer checks**, include one repeatable exercise. The group name must match App Store Connect.',
        },
        {
          kind: 'code',
          language: 'bash',
          code: 'eas submit --platform ios \\\n  --groups "Timer checks" \\\n  --what-to-test "Pause at ten seconds, wait, then resume."',
        },
        {
          kind: 'paragraph',
          text: 'For external testing, add a build to the group in App Store Connect. Provide the beta description, feedback email and test instructions. Submit the first build of the version for Beta App Review and invite testers after approval.',
        },
        { kind: 'callout', tone: 'tip', text: 'TestFlight builds expire 90 days after upload. Check the date before reusing an old invitation for a new round of testing.' },
      ],
      sources: [
        { title: 'TestFlight distribution', url: 'https://docs.expo.dev/submit/testflight.md' },
      ],
    },
    {
      slug: 'edit-a-store-listing',
      title: 'Edit the App Store listing',
      summary: 'Pull, check and upload a localized subtitle with Expo Metadata.',
      minutes: 2,
      blocks: [
        {
          kind: 'paragraph',
          text: 'The timer now supports repeat intervals. Update the App Store subtitle to describe that feature. For an existing listing, Expo Metadata can bring the current text into your project so you can review the edit alongside the code.',
        },
        {
          kind: 'timeline',
          title: 'A small listing change',
          events: [
            { label: 'Pull', detail: 'Run `eas metadata:pull` to get the current listing. Save any local edits first.' },
            { label: 'Edit', detail: 'Open `store.config.json` and find the subtitle under `apple.info` for the language you want to change.' },
            { label: 'Check', detail: 'Run `eas metadata:lint` and fix any errors. Review the changed fields and locales.' },
            { label: 'Push', detail: 'Once Apple has processed the new build for this version, run `eas metadata:push`.' },
          ],
        },
        {
          kind: 'code',
          language: 'json',
          title: 'Field inside the en-US entry',
          code: '{ "subtitle": "Repeat timed intervals" }',
        },
        {
          kind: 'callout',
          tone: 'note',
          title: 'Verify in App Store Connect',
          text: 'Expo Metadata is in beta and supports the Apple App Store. Check the updated listing after the push. If only some fields succeeded, correct the others and push again.',
        },
      ],
      sources: [
        { title: 'Get started with Expo Metadata', url: 'https://docs.expo.dev/eas/metadata/getting-started.md' },
      ],
    },
    {
      slug: 'submit-after-building',
      title: 'Submit a build automatically',
      summary: 'Send the exact file that finishes building to a chosen submission profile.',
      minutes: 1,
      blocks: [
        {
          kind: 'paragraph',
          text: 'When several builds finish close together, selecting the newest file by hand can send the wrong one to testers. Automatic submission connects a specific build job to its own upload.',
        },
        {
          kind: 'sequence',
          title: 'A production build for a test track',
          actors: [
            { id: 'cli', label: 'EAS CLI' },
            { id: 'build', label: 'Build' },
            { id: 'submit', label: 'Submit' },
          ],
          messages: [
            { from: 'cli', to: 'build', label: 'Use production' },
            { from: 'build', to: 'submit', label: 'Send finished AAB' },
            { from: 'submit', to: 'cli', label: 'Report upload status', reply: true },
          ],
        },
        {
          kind: 'paragraph',
          text: 'Set up Play submission access first. The `--auto-submit` flag looks for a submit profile with the same name as the build profile. To target the internal draft profile explicitly, choose it by name.',
        },
        {
          kind: 'code',
          language: 'bash',
          title: 'Use the saved test-draft profile',
          code: 'eas build --platform android \\\n  --profile production \\\n  --auto-submit-with-profile=test-draft',
        },
        {
          kind: 'callout',
          tone: 'tip',
          text: 'Follow the submission details link to check the upload separately from the build. If the upload fails because store access is missing, fix that access and submit the completed bundle again.',
        },
      ],
      sources: [
        { title: 'Automate submissions', url: 'https://docs.expo.dev/build/automate-submissions.md' },
        { title: 'Submission profiles', url: 'https://docs.expo.dev/submit/eas-json.md' },
      ],
    },
  ],
} satisfies Topic;
