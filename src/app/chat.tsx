import { createSessionAsync, LanguageModelError, type LanguageModelSession } from 'expo-ai';
import { router, Stack } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { KeyboardChatScrollView, type KeyboardChatScrollViewRef, KeyboardStickyView } from 'react-native-keyboard-controller';
import { useSharedValue, withTiming } from 'react-native-reanimated';
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { useReadingContext } from '@/ai/reading-context';
import { buildPrompt, overflowInstructions, RESPONSE_TOKEN_BUDGET } from '@/ai/prompt';
import { retrieveForQuestion } from '@/ai/retrieval';
import { COMPOSER_MIN_HEIGHT, ChatComposer } from '@/components/chat/chat-composer';
import { ChatMessage, type ChatMessageModel, type ChatSource } from '@/components/chat/chat-message';
import { ModelGate } from '@/components/chat/model-gate';
import { SuggestedQuestions } from '@/components/chat/suggested-questions';
import { getLesson, getTopic } from '@/content';
import { colors } from '@/theme/colors';

const BASE_INSTRUCTIONS =
  'You are the offline guide for Learn Expo Services. Answer only from the excerpts and screen context in each prompt. Excerpts can come from any lesson in the app; use them to connect topics when asked. Keep answers to three sentences or fewer. Say “I don’t have that in these lessons.” only when no excerpt covers the question. Never invent facts and never use the internet.';

/** Space between the input and the screen edge or keyboard. */
const MARGIN = 8;
/** Space between the last message and the top of the input. */
const GAP = 12;
/** Bottom padding for the messages above the bottom safe area: the input, its margin, and a gap. */
const CONTENT_BOTTOM = MARGIN + COMPOSER_MIN_HEIGHT + GAP;

function generationErrorMessage(error: unknown): string {
  switch (error instanceof LanguageModelError ? error.code : undefined) {
    case 'ERR_APP_BACKGROUND':
      return 'Keep the app open while the model answers. Please ask again.';
    case 'ERR_MODEL_NOT_READY':
    case 'ERR_MODEL_UNAVAILABLE':
      return 'The on-device model is unavailable. Reopen Ask AI to check again.';
    case 'ERR_MODEL_REFUSAL':
      return 'The model declined this question. Try asking it another way.';
    case 'ERR_UNSUPPORTED_LANGUAGE':
      return 'The on-device model doesn’t support this language.';
    case 'ERR_RATE_LIMITED':
    case 'ERR_SESSION_BUSY':
      return 'The on-device model is busy. Try again in a moment.';
    default:
      return 'The on-device model couldn’t answer. Please try again.';
  }
}

function lessonLabel(context: ReturnType<typeof useReadingContext>): string {
  if (context.screen === 'home') return 'Learn Expo Services';
  const topic = getTopic(context.topicSlug);
  if (context.screen === 'topic') return topic?.title ?? context.topicSlug;
  return getLesson(context.topicSlug, context.lessonSlug)?.title ?? context.lessonSlug;
}

function suggestedQuestions(context: ReturnType<typeof useReadingContext>): string[] {
  if (context.screen === 'lesson') {
    const lesson = getLesson(context.topicSlug, context.lessonSlug);
    if (lesson) {
      const firstHeading = lesson.blocks.find((block) => block.kind === 'heading');
      return [
        'What does this lesson explain?',
        firstHeading && firstHeading.kind === 'heading' ? `Explain “${firstHeading.text}” step by step.` : 'What happens step by step?',
        'What should I remember from this lesson?',
      ];
    }
  }
  if (context.screen === 'topic') {
    const topic = getTopic(context.topicSlug);
    return [`What is ${topic?.title ?? 'this topic'} about?`, 'Which lesson should I read first?', 'How do these lessons fit together?'];
  }
  return ['What can I learn here?', 'How is this app organized?', 'What does Expo do?'];
}

export default function ChatScreen() {
  // A floating sheet has its own safe area.
  return (
    <SafeAreaProvider style={{ flex: 1 }}>
      <ChatChrome />
      <ModelGate>
        <ChatBody />
      </ModelGate>
    </SafeAreaProvider>
  );
}

function ChatBody() {
  const context = useReadingContext();
  const insets = useSafeAreaInsets();
  const [messages, setMessages] = useState<ChatMessageModel[]>([]);
  const [question, setQuestion] = useState('');
  const sessionRef = useRef<LanguageModelSession | null>(null);
  const requestRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<KeyboardChatScrollViewRef>(null);
  const composerGrowth = useSharedValue(0);
  const atEndRef = useRef(true);

  const currentLesson = lessonLabel(context);
  const suggestions = useMemo(() => suggestedQuestions(context), [context]);

  useEffect(() => {
    return () => {
      requestRef.current?.abort();
      sessionRef.current?.dispose();
      sessionRef.current = null;
    };
  }, []);

  const ask = async (rawQuestion: string) => {
    const trimmed = rawQuestion.trim();
    if (!trimmed || requestRef.current) return;

    const ranked = retrieveForQuestion(trimmed, context.screen === 'home' ? {} : { topicSlug: context.topicSlug, lessonSlug: context.screen === 'lesson' ? context.lessonSlug : undefined });
    const prompt = buildPrompt(context, trimmed, ranked);
    const messageId = `assistant-${Date.now()}`;
    const sources = ranked
      .map((chunk) => ({
        id: chunk.id,
        topicSlug: chunk.topicSlug,
        lessonSlug: chunk.lessonSlug,
        lessonTitle: chunk.lessonTitle,
      }))
      .filter((source, index, all) => all.findIndex((candidate) => candidate.topicSlug === source.topicSlug && candidate.lessonSlug === source.lessonSlug) === index);
    const request = new AbortController();
    requestRef.current = request;
    atEndRef.current = true;
    setQuestion('');
    setMessages((current) => [
      ...current,
      { id: `user-${Date.now()}`, role: 'user', text: trimmed },
      {
        id: messageId,
        role: 'assistant',
        text: '',
        isStreaming: true,
        sources,
      },
    ]);

    function updateAnswer(text: string, isStreaming: boolean, error = false) {
      setMessages((current) =>
        current.map((message) => (message.id === messageId ? { ...message, text, isStreaming, error } : message)),
      );
    }

    let answer = '';
    let instructions = BASE_INSTRUCTIONS;
    try {
      for (let attempt = 0; attempt < 2; attempt++) {
        if (!sessionRef.current) {
          const session = await createSessionAsync({ instructions });
          // Session creation itself cannot be aborted if the sheet closes.
          if (request.signal.aborted) {
            session.dispose();
            return;
          }
          sessionRef.current = session;
        }

        try {
          const stream = sessionRef.current.generateStream(prompt.text, {
            signal: request.signal,
            maximumOutputTokens: process.env.EXPO_OS === 'web' ? undefined : RESPONSE_TOKEN_BUDGET,
          });
          for await (const event of stream) {
            if (request.signal.aborted) return;
            if (event.type === 'text') {
              answer = event.text;
              updateAnswer(answer, true);
            } else if (event.type === 'result') {
              updateAnswer(event.result.value, false);
            }
          }
          return;
        } catch (error) {
          if (request.signal.aborted) return;
          if (!(error instanceof LanguageModelError) || error.code !== 'ERR_CONTEXT_WINDOW_EXCEEDED') throw error;

          sessionRef.current.dispose();
          sessionRef.current = null;
          if (attempt === 1) {
            updateAnswer('The conversation was too long. Please try the question again.', false, true);
            return;
          }
          instructions = overflowInstructions(prompt.currentScreen, prompt.question, answer);
          updateAnswer('', true);
        }
      }
    } catch (error) {
      if (!request.signal.aborted) {
        updateAnswer(generationErrorMessage(error), false, true);
      }
    } finally {
      requestRef.current = null;
    }
  };

  const openSource = (source: ChatSource) => {
    router.push({
      pathname: '/[topic]/[lesson]',
      params: { topic: source.topicSlug, lesson: source.lessonSlug, from: 'chat' },
    });
  };

  return (
    <>
      {/* One non-collapsable child, so the form sheet does not take over the scroll view's frame. */}
      <View collapsable={false} style={styles.screen}>
        <KeyboardChatScrollView
          ref={scrollRef}
          // The input rests above the bottom safe area, so the keyboard lifts content by its height minus that inset.
          offset={insets.bottom}
          extraContentPadding={composerGrowth}
          keyboardLiftBehavior="always"
          keyboardDismissMode="interactive"
          keyboardShouldPersistTaps="handled"
          // Insets are explicit (sheet-local, header included) so scrollToEnd and the keyboard padding agree on where the end is.
          contentInsetAdjustmentBehavior="never"
          automaticallyAdjustsScrollIndicatorInsets={false}
          contentContainerStyle={[styles.messages, { paddingTop: insets.top + 14, paddingBottom: insets.bottom + CONTENT_BOTTOM }]}
          scrollIndicatorInsets={{ top: insets.top, bottom: insets.bottom + CONTENT_BOTTOM - GAP }}
          // Stay pinned to the end while answers stream in. Only a drag unpins; reaching the end again re-pins.
          onEndVisible={(visible) => {
            if (visible) atEndRef.current = true;
          }}
          onScrollBeginDrag={() => {
            atEndRef.current = false;
          }}
          // The sheet changes height when the keyboard opens or a detent changes; keep the end in view if it was.
          onLayout={() => {
            if (atEndRef.current) scrollRef.current?.scrollToEnd({ animated: false });
          }}
          onContentSizeChange={() => {
            if (messages.length && atEndRef.current) scrollRef.current?.scrollToEnd({ animated: true });
          }}
        >
          <SafeAreaView edges={['left', 'right']} style={styles.column}>
            {!messages.length ? (
              <View style={styles.empty}>
                <Text style={styles.emptyTitle}>{currentLesson}</Text>
                <Text style={styles.emptyCopy}>Ask about Expo Services on this device. AI answers can be inaccurate. Check the linked lessons and their sources.</Text>
                <SuggestedQuestions questions={suggestions} onSelect={(item) => void ask(item)} />
              </View>
            ) : null}
            {messages.map((message) => (
              <ChatMessage key={message.id} message={message} onSourcePress={openSource} />
            ))}
          </SafeAreaView>
        </KeyboardChatScrollView>
        {/* Floats over the messages so they scroll behind the glass. When the keyboard opens, the safe area inset is already below it. */}
        <KeyboardStickyView offset={{ opened: insets.bottom }} style={styles.dock}>
          <SafeAreaView edges={['left', 'right']}>
            <View
              style={[styles.dockInner, { paddingBottom: insets.bottom + MARGIN }]}
              onLayout={(event) => {
                const grown = event.nativeEvent.layout.height - (insets.bottom + MARGIN * 2 + COMPOSER_MIN_HEIGHT);
                composerGrowth.set(withTiming(Math.max(grown, 0), { duration: 200 }));
              }}
            >
              <ChatComposer
                value={question}
                placeholder={context.screen === 'lesson' ? 'Ask about this lesson' : context.screen === 'topic' ? 'Ask about this topic' : 'Ask about the lessons'}
                onChangeText={setQuestion}
                onSubmit={() => void ask(question)}
                disabled={messages.at(-1)?.isStreaming}
              />
            </View>
          </SafeAreaView>
        </KeyboardStickyView>
      </View>
    </>
  );
}

function ChatChrome() {
  if (process.env.EXPO_OS !== 'ios') return null;

  return (
    <>
      <Stack.Screen options={{ title: 'Ask AI' }} />
      <Stack.Toolbar placement="left">
        <Stack.Toolbar.Button icon="xmark" accessibilityLabel="Close" onPress={() => router.back()} />
      </Stack.Toolbar>
    </>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.systemBackground,
  },
  messages: {
    flexGrow: 1,
  },
  column: {
    flexGrow: 1,
    justifyContent: 'flex-end',
    gap: 10,
    paddingHorizontal: 16,
  },
  dock: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
  dockInner: {
    paddingHorizontal: 12,
    paddingTop: MARGIN,
  },
  empty: {
    alignItems: 'center',
    gap: 12,
    marginTop: 'auto',
    marginBottom: 'auto',
    paddingHorizontal: 20,
  },
  emptyTitle: {
    color: colors.label,
    fontSize: 18,
    fontWeight: '600',
  },
  emptyCopy: {
    color: colors.secondaryLabel,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
});
