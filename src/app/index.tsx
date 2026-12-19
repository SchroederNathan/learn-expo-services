import { Stack } from 'expo-router';
import { type SFSymbol, SymbolView } from 'expo-symbols';
import { Text, useWindowDimensions, View } from 'react-native';

import { useReportReadingContext } from '@/ai/reading-context';
import { AskAIToolbar } from '@/components/ask-ai-toolbar';
import { GroupedRow, GroupedSection } from '@/components/grouped-list';
import { ScreenScroll } from '@/components/screen-scroll';
import { topics } from '@/content';
import type { Topic } from '@/content/schema';
import { colors } from '@/theme/colors';

export default function TopicsScreen() {
  useReportReadingContext({ screen: 'home' });
  const { width } = useWindowDimensions();
  const columns = width >= 700 ? [topics.slice(0, 7), topics.slice(7)] : [topics];
  return (
    <>
      <Stack.Screen options={{ title: 'Learn Expo Services' }} />
      <AskAIToolbar />
      <ScreenScroll maxWidth={1180} gap={16} grouped>
        <Text style={{ color: colors.secondaryLabel, fontSize: 15, lineHeight: 20, paddingHorizontal: 4 }}>
          Explore Expo Services with illustrated lessons you can read offline.
        </Text>
        <View style={{ flexDirection: 'row', gap: 16, alignItems: 'flex-start' }}>
          {columns.map((column, index) => (
            <View key={index} style={{ flex: 1 }}>
              <GroupedSection>{column.map(topicRow)}</GroupedSection>
            </View>
          ))}
        </View>
      </ScreenScroll>
    </>
  );
}

const topicIcons = {
  foundations: 'school', build: 'build', update: 'system_update', fingerprint: 'fingerprint',
  repack: 'inventory_2', workflows: 'account_tree', 'testing-and-devices': 'devices',
  'submit-and-stores': 'storefront', 'environment-variables': 'tune', hosting: 'language',
  monitoring: 'monitoring', 'developer-tools': 'terminal', advanced: 'extension',
} as const;

function topicRow(topic: Topic) {
  const icon = topicIcons[topic.slug];
  return (
    <GroupedRow
      key={topic.slug}
      href={`/${topic.slug}`}
      leading={<SymbolView name={{ ios: topic.symbol as SFSymbol, android: icon, web: icon }} size={22} tintColor={colors.blue} />}
      title={topic.title}
      subtitle={topic.summary}
      meta={`${topic.lessons.length} lessons`}
    />
  );
}
