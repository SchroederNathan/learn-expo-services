import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme/colors';

export type ChatSource = {
  id: string;
  topicSlug: string;
  lessonSlug: string;
  lessonTitle: string;
};

export type ChatMessageModel = {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  isStreaming?: boolean;
  sources?: ChatSource[];
  error?: boolean;
};

type Props = {
  message: ChatMessageModel;
  onSourcePress: (source: ChatSource) => void;
};

export function ChatMessage({ message, onSourcePress }: Props) {
  const isUser = message.role === 'user';
  return (
    <View style={[styles.message, isUser ? styles.userMessage : styles.assistantMessage]}>
      <Text selectable style={[styles.body, isUser ? styles.userText : styles.assistantText]}>
        {message.text || (message.isStreaming ? 'Thinking…' : '')}
      </Text>
      {message.isStreaming ? <Text style={styles.streaming}>●</Text> : null}
      {!isUser && message.sources?.length ? (
        <View style={styles.sources}>
          <Text style={styles.sourcesLabel}>Sources</Text>
          {message.sources.map((source) => (
            <Pressable
              key={source.id}
              accessibilityRole="link"
              accessibilityLabel={`Open lesson ${source.lessonTitle}`}
              onPress={() => onSourcePress(source)}
              style={({ pressed }) => [styles.source, pressed && styles.pressed]}
            >
              <Text style={styles.sourceText}>{source.lessonTitle}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  message: {
    maxWidth: '92%',
    borderRadius: 18,
    paddingHorizontal: 15,
    paddingVertical: 11,
    gap: 7,
    borderCurve: 'continuous',
  },
  userMessage: {
    alignSelf: 'flex-end',
    backgroundColor: colors.blue,
  },
  assistantMessage: {
    alignSelf: 'flex-start',
    backgroundColor: colors.secondarySystemBackground,
  },
  body: {
    fontSize: 16,
    lineHeight: 23,
  },
  userText: {
    color: '#fff',
  },
  assistantText: {
    color: colors.label,
  },
  streaming: {
    color: colors.blue,
    fontSize: 10,
    lineHeight: 10,
  },
  sources: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.separator,
    paddingTop: 8,
    gap: 4,
  },
  sourcesLabel: {
    color: colors.tertiaryLabel,
    fontSize: 12,
    fontWeight: '600',
  },
  source: {
    alignSelf: 'flex-start',
    paddingVertical: 2,
  },
  sourceText: {
    color: colors.blue,
    fontSize: 13,
  },
  pressed: {
    opacity: 0.55,
  },
});
