import { Stack, Link, Redirect, router, useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';

import { useReportReadingContext } from '@/ai/reading-context';
import { getTopic, getLesson } from '@/content';
import { AskAIToolbar } from '@/components/ask-ai-toolbar';
import { ScreenScroll } from '@/components/screen-scroll';
import { LessonBlocks } from '@/components/blocks';
import { colors } from '@/theme/colors';

export default function LessonScreen() {
  const { topic: topicParam, lesson: lessonParam, from } = useLocalSearchParams<{ topic: string; lesson: string; from?: string }>();
  const topic = getTopic(topicParam ?? '');
  const lesson = topic ? getLesson(topic.slug, lessonParam ?? '') : undefined;
  useReportReadingContext({ screen: 'lesson', topicSlug: topic?.slug ?? 'foundations', lessonSlug: lesson?.slug ?? '' });
  if (!topic || !lesson) {
    return <Redirect href="/" />;
  }
  const index = topic.lessons.findIndex((item) => item.slug === lesson.slug);
  const previous = topic.lessons[index - 1];
  const next = topic.lessons[index + 1];
  return (
    <>
      <Stack.Screen options={{ title: lesson.title, headerLargeTitleEnabled: false }} />
      {process.env.EXPO_OS === 'ios' && from === 'chat' && (
        <Stack.Toolbar placement="left">
          <Stack.Toolbar.Button icon="xmark" accessibilityLabel="Close lesson" onPress={() => router.back()} />
        </Stack.Toolbar>
      )}
      <AskAIToolbar />
      <ScreenScroll maxWidth={900} gap={20}>
        <View style={{ gap: 6 }}><Text selectable style={{ color: colors.secondaryLabel, fontSize: 15, lineHeight: 21 }}>{lesson.summary}</Text><Text selectable style={{ color: colors.tertiaryLabel, fontSize: 13 }}>{lesson.minutes} min lesson</Text></View>
        <View style={{ gap: 18 }}><LessonBlocks blocks={lesson.blocks} /></View>
        <View style={{ gap: 8 }}>
          <Text accessibilityRole="header" style={{ color: colors.label, fontSize: 17, fontWeight: '600' }}>
            Expo documentation
          </Text>
          {lesson.sources.map(({ title, url }) => (
            <Link
              key={url}
              href={url.replace(/\.md(?=#|$)/, '/') as `https://docs.expo.dev/${string}`}
              target="_blank"
              rel="noreferrer"
              style={{ color: colors.blue, fontSize: 16, paddingVertical: 6 }}
            >
              {title} ↗
            </Link>
          ))}
        </View>
        <View style={{ gap: 10, borderTopWidth: 1, borderColor: colors.separator, paddingTop: 18 }}>
          {previous ? <Link href={`/${topic.slug}/${previous.slug}`}><Text selectable style={{ color: colors.blue, fontSize: 16 }}>‹ Previous: {previous.title}</Text></Link> : null}
          {next ? <Link href={`/${topic.slug}/${next.slug}`}><Text selectable style={{ color: colors.blue, fontSize: 16 }}>Next: {next.title} ›</Text></Link> : null}
        </View>
      </ScreenScroll>
    </>
  );
}
