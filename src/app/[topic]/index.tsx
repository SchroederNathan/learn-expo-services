import { Redirect, Stack, useLocalSearchParams } from 'expo-router';
import { Text } from 'react-native';

import { useReportReadingContext } from '@/ai/reading-context';
import { AskAIToolbar } from '@/components/ask-ai-toolbar';
import { GroupedRow, GroupedSection } from '@/components/grouped-list';
import { ScreenScroll } from '@/components/screen-scroll';
import { getTopic } from '@/content';
import { colors } from '@/theme/colors';

export default function TopicScreen() {
  const { topic: topicParam } = useLocalSearchParams<{ topic: string }>();
  const topic = getTopic(topicParam ?? '');
  useReportReadingContext({ screen: 'topic', topicSlug: topic?.slug ?? 'foundations' });
  if (!topic) return <Redirect href="/" />;
  return (
    <>
      <Stack.Screen options={{ title: topic.title }} />
      <AskAIToolbar />
      <ScreenScroll maxWidth={760} gap={16} grouped>
        <Text style={{ color: colors.secondaryLabel, fontSize: 15, lineHeight: 20, paddingHorizontal: 4 }}>{topic.summary}</Text>
        <GroupedSection>
          {topic.lessons.map((lesson, index) => (
            <GroupedRow
              key={lesson.slug}
              href={`/${topic.slug}/${lesson.slug}`}
              leading={<Text style={{ color: colors.blue, fontSize: 17, fontWeight: '600', fontVariant: ['tabular-nums'] }}>{index + 1}</Text>}
              title={lesson.title}
              subtitle={lesson.summary}
              meta={`${lesson.minutes} min`}
            />
          ))}
        </GroupedSection>
      </ScreenScroll>
    </>
  );
}
