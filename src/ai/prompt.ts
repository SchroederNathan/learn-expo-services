import { getLesson, getTopic } from '@/content';
import type { ReadingContext } from '@/ai/reading-context';
import type { RankedChunk } from '@/ai/retrieval';

export const MODEL_CONTEXT_WINDOW_TOKENS = 4096;
export const RESPONSE_TOKEN_BUDGET = 320;
export const INSTRUCTIONS_TOKEN_BUDGET = 260;
export const CURRENT_SCREEN_TOKEN_BUDGET = 300;
export const RETRIEVED_TOKEN_BUDGET = 1_650;
export const QUESTION_TOKEN_BUDGET = 180;
export const PROMPT_TOKEN_BUDGET =
  INSTRUCTIONS_TOKEN_BUDGET +
  CURRENT_SCREEN_TOKEN_BUDGET +
  RETRIEVED_TOKEN_BUDGET +
  QUESTION_TOKEN_BUDGET;

/** A typed prompt envelope kept separate from its serialized form for testing and inspection. */
export type GroundedPrompt = {
  instructions: string;
  currentScreen: string;
  retrievedExcerpts: {
    sourceId: string;
    lessonTitle: string;
    topicTitle: string;
    excerpt: string;
  }[];
  question: string;
  estimatedTokens: number;
  text: string;
};

export type PromptBudget = {
  instructions: number;
  currentScreen: number;
  retrievedExcerpts: number;
  question: number;
  response: number;
  contextWindow: number;
};

function truncateToBudget(value: string, tokenBudget: number): string {
  const characterBudget = tokenBudget * 4;
  if (value.length <= characterBudget) return value;
  return `${value.slice(0, Math.max(0, characterBudget - 1)).trimEnd()}…`;
}

function estimateTokens(value: string): number {
  return Math.max(1, Math.ceil(value.length / 4));
}

export function currentScreenText(context: ReadingContext): string {
  if (context.screen === 'home') return 'The reader is on the Learn Expo Services home screen.';
  const topic = getTopic(context.topicSlug);
  if (context.screen === 'topic') {
    return topic
      ? `The reader is browsing the “${topic.title}” topic. Topic summary: ${topic.summary}`
      : `The reader is browsing topic ${context.topicSlug}.`;
  }
  const lesson = getLesson(context.topicSlug, context.lessonSlug);
  return lesson
    ? `The reader is reading “${lesson.title}” in “${topic?.title ?? context.topicSlug}”. Lesson summary: ${lesson.summary}`
    : `The reader is reading lesson ${context.lessonSlug}.`;
}

export function buildPrompt(
  context: ReadingContext,
  question: string,
  excerpts: readonly RankedChunk[],
): GroundedPrompt {
  const instructions = truncateToBudget(
    'You are the offline guide for Learn Expo Services. Answer only from the provided excerpts and the reader screen context. For a factual question, give just the requested fact in one sentence. For an explanation, use up to three sentences. When asked how the open lesson relates to another topic, use excerpts from both and name the lessons. Use current product names. Discuss older names only when asked. If no excerpt covers the question, say exactly “I don’t have that in these lessons.” Never invent commands, APIs, or facts. Do not use the internet.',
    INSTRUCTIONS_TOKEN_BUDGET,
  );
  const screen = truncateToBudget(currentScreenText(context), CURRENT_SCREEN_TOKEN_BUDGET);
  const retrievedExcerpts = excerpts.map((excerpt) => ({
    sourceId: excerpt.id,
    lessonTitle: excerpt.lessonTitle,
    topicTitle: excerpt.topicTitle,
    excerpt: truncateToBudget(excerpt.text, Math.max(80, Math.floor(RETRIEVED_TOKEN_BUDGET / Math.max(1, excerpts.length)))),
  }));
  let remaining = RETRIEVED_TOKEN_BUDGET * 4;
  const selected: GroundedPrompt['retrievedExcerpts'] = [];
  for (const excerpt of retrievedExcerpts) {
    const excerptText = truncateToBudget(excerpt.excerpt, Math.floor(remaining / 4));
    if (!excerptText) continue;
    selected.push({ ...excerpt, excerpt: excerptText });
    remaining -= excerptText.length;
    if (remaining <= 0) break;
  }
  const boundedQuestion = truncateToBudget(question.trim(), QUESTION_TOKEN_BUDGET);
  const text = [
    '[INSTRUCTIONS]',
    instructions,
    '[CURRENT SCREEN]',
    screen,
    '[LESSON EXCERPTS]',
    selected.length
      ? selected.map((item) => item.excerpt).join('\n\n')
      : '(No matching excerpt was found.)',
    '[QUESTION]',
    boundedQuestion,
  ].join('\n\n');
  return {
    instructions,
    currentScreen: screen,
    retrievedExcerpts: selected,
    question: boundedQuestion,
    estimatedTokens: estimateTokens(text),
    text,
  };
}

export function overflowInstructions(summary: string, lastQuestion: string, lastAnswer: string): string {
  const compactSummary = truncateToBudget(summary || 'No earlier answer summary is available.', 180);
  const compactQuestion = truncateToBudget(lastQuestion, 110);
  const compactAnswer = truncateToBudget(lastAnswer || 'No answer was produced.', 180);
  return [
    'You are the offline guide for Learn Expo Services. Answer only from excerpts supplied in each prompt; they can come from any lesson in the app. Keep answers to three sentences or fewer and say when no excerpt covers the question. Do not use the internet.',
    `Conversation summary: ${compactSummary}`,
    `Last question: ${compactQuestion}`,
    `Last answer: ${compactAnswer}`,
  ].join('\n');
}

export const promptBudget: PromptBudget = {
  instructions: INSTRUCTIONS_TOKEN_BUDGET,
  currentScreen: CURRENT_SCREEN_TOKEN_BUDGET,
  retrievedExcerpts: RETRIEVED_TOKEN_BUDGET,
  question: QUESTION_TOKEN_BUDGET,
  response: RESPONSE_TOKEN_BUDGET,
  contextWindow: MODEL_CONTEXT_WINDOW_TOKENS,
};
