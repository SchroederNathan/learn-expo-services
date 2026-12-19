import { topics } from '@/content';
import type {
  Block,
  BuildupFrame,
  FlowDiagram,
  Lesson,
  Topic,
  TreeNode,
} from '@/content/schema';

export type LessonChunk = {
  id: string;
  topicSlug: Topic['slug'];
  topicTitle: string;
  lessonSlug: Lesson['slug'];
  lessonTitle: string;
  /** What the model reads: the excerpt with its topic and lesson title in front. */
  text: string;
  /** What the ranker scores: the excerpt alone. Scoring the title prefix made every chunk of the current lesson outrank other topics. */
  body: string;
  blockKind: Block['kind'];
};

export type RankedChunk = LessonChunk & { score: number };

const TOKEN_RE = /[a-z0-9][a-z0-9_-]*/gi;

/** Folds simple plurals so "fingerprints" matches "fingerprint". */
function stem(word: string): string {
  if (word.length > 4 && word.endsWith('ies')) return `${word.slice(0, -3)}y`;
  if (word.length > 3 && word.endsWith('s') && !word.endsWith('ss')) return word.slice(0, -1);
  return word;
}

/** Question words that say what kind of answer is wanted, not what it is about. */
const QUESTION_FILLER = new Set(
  'a an and are about can compare connect connected connection difference differ do does explain fit for from how i in is it its lesson me my of on or relate related relation relationship tell that the these this those to topic what when where which why with work'.split(' '),
);

/** The words in a question that name its subject. Empty for "what does this lesson explain?". */
export function subjectTerms(question: string): string[] {
  // Filter before stemming, so "this" is not folded to "thi" and kept.
  const words = question.toLocaleLowerCase().match(TOKEN_RE) ?? [];
  return [...new Set(words.filter((word) => !QUESTION_FILLER.has(word)).map(stem))];
}

function tokens(value: string): string[] {
  return (value.toLocaleLowerCase().match(TOKEN_RE) ?? []).map(stem);
}

function clean(value: string): string {
  return value
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\`([^\`]+)\`/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function splitText(value: string, maxCharacters = 720): string[] {
  const text = clean(value);
  if (text.length <= maxCharacters) return text ? [text] : [];
  const sentences = text.split(/(?<=[.!?])\s+/);
  const result: string[] = [];
  let current = '';
  for (const sentence of sentences) {
    if (!sentence) continue;
    if (current && current.length + sentence.length + 1 > maxCharacters) {
      result.push(current);
      current = '';
    }
    current = current ? `${current} ${sentence}` : sentence;
  }
  if (current) result.push(current);
  return result.length ? result : [text.slice(0, maxCharacters)];
}

function diagramText(diagram: FlowDiagram): string {
  const parts = [
    diagram.title,
    diagram.caption,
    ...diagram.nodes.flatMap((node) => [node.label, node.detail]),
    ...diagram.edges.map((edge) => edge.label),
  ];
  return parts.filter(Boolean).join('. ');
}

function treeText(node: TreeNode): string {
  return [node.label, node.detail, ...(node.children ?? []).map(treeText)].filter(Boolean).join('. ');
}

function blockText(block: Block): string {
  switch (block.kind) {
    case 'heading':
    case 'paragraph':
      return block.text;
    case 'list':
      return block.items.join('. ');
    case 'callout':
      return [block.title, block.text].filter(Boolean).join('. ');
    case 'code':
      return [block.title, block.code].filter(Boolean).join('\n');
    case 'flow':
      return diagramText(block);
    case 'buildup':
      return [
        block.title,
        ...block.frames.flatMap((frame: BuildupFrame) => [frame.caption, diagramText(frame.diagram)]),
      ].filter(Boolean).join('. ');
    case 'sequence':
      return [
        block.title,
        block.caption,
        ...block.actors.map((actor) => actor.label),
        ...block.messages.map((message) => message.label),
      ].filter(Boolean).join('. ');
    case 'chart':
      return [
        block.title,
        block.caption,
        block.unit,
        ...block.points.flatMap((point) => [point.x, String(point.y)]),
      ].filter(Boolean).join('. ');
    case 'compare':
      return [
        block.title,
        ...block.rows.map((row) =>
          [row.label, ...row.cells.map((cell, index) => `${block.columns[index]} = ${cell}`)].join(' | '),
        ),
      ].filter(Boolean).join('. ');
    case 'timeline':
      return [
        block.title,
        ...block.events.flatMap((event) => [event.label, event.detail]),
      ].filter(Boolean).join('. ');
    case 'tree':
      return [block.title, block.caption, treeText(block.root)].filter(Boolean).join('. ');
  }
}

function addBlockChunks(index: LessonChunk[], topic: Topic, lesson: Lesson, block: Block, blockIndex: number) {
  const prefix = `Lesson “${lesson.title}” in topic “${topic.title}”`;
  for (const [partIndex, part] of splitText(blockText(block)).entries()) {
    index.push({
      id: `${topic.slug}/${lesson.slug}/${blockIndex}-${partIndex}`,
      topicSlug: topic.slug,
      topicTitle: topic.title,
      lessonSlug: lesson.slug,
      lessonTitle: lesson.title,
      text: `${prefix}\n${part}`,
      body: part,
      blockKind: block.kind,
    });
  }
}

/** Build the searchable index from every lesson and every knowledge-bearing block. */
export function buildChunkIndex(sourceTopics: readonly Topic[] = topics): LessonChunk[] {
  const index: LessonChunk[] = [];
  for (const topic of sourceTopics) {
    for (const lesson of topic.lessons) {
      // The summary is useful for broad questions even before the first block.
      addBlockChunks(index, topic, lesson, {
        kind: 'paragraph',
        text: lesson.summary,
      }, -1);
      lesson.blocks.forEach((block, indexInLesson) => addBlockChunks(index, topic, lesson, block, indexInLesson));
    }
  }
  return index;
}

export const chunkIndex = buildChunkIndex();

type DocumentStats = {
  length: number;
  termFrequency: Map<string, number>;
};

function statsFor(chunk: LessonChunk): DocumentStats {
  const words = tokens(chunk.body);
  const termFrequency = new Map<string, number>();
  for (const word of words) termFrequency.set(word, (termFrequency.get(word) ?? 0) + 1);
  return { length: words.length, termFrequency };
}

/** Small, dependency-free BM25 ranker tuned for short lesson chunks. */
export function searchChunks(query: string, limit = 6, sourceChunks: readonly LessonChunk[] = chunkIndex): RankedChunk[] {
  const queryTerms = subjectTerms(query);
  if (!queryTerms.length || !sourceChunks.length) return [];

  const documents = sourceChunks.map(statsFor);
  const averageLength = documents.reduce((sum, doc) => sum + doc.length, 0) / Math.max(1, documents.length);
  const documentFrequency = new Map<string, number>();
  for (const term of queryTerms) {
    documentFrequency.set(term, documents.reduce((count, doc) => count + (doc.termFrequency.has(term) ? 1 : 0), 0));
  }

  const k1 = 1.35;
  const b = 0.68;
  return sourceChunks
    .map((chunk, index) => {
      const document = documents[index];
      let score = 0;
      for (const term of queryTerms) {
        const frequency = document.termFrequency.get(term) ?? 0;
        if (!frequency) continue;
        const df = documentFrequency.get(term) ?? 0;
        const idf = Math.log(1 + (documents.length - df + 0.5) / (df + 0.5));
        score += idf * ((frequency * (k1 + 1)) / (frequency + k1 * (1 - b + b * (document.length / Math.max(1, averageLength)))));
      }
      // A title match is a useful tie-breaker for short user questions.
      const titleTerms = tokens(`${chunk.topicTitle} ${chunk.lessonTitle}`);
      score += queryTerms.filter((term) => titleTerms.includes(term)).length * 0.55;
      return { ...chunk, score };
    })
    .filter((chunk) => chunk.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}


/** Code excerpts repeat keywords, so they outrank the prose that explains them. */
const CODE_WEIGHT = 0.75;
/** How much an excerpt gains for also naming the open lesson's subject: those excerpts bridge the two. */
const BRIDGE_WEIGHT = 0.35;

function rankAcrossLessons(question: string, open: LessonChunk | undefined): RankedChunk[] {
  const bridge = new Map(open ? searchChunks(`${open.topicTitle} ${open.lessonTitle}`, chunkIndex.length).map((chunk) => [chunk.id, chunk.score]) : []);
  return searchChunks(question, chunkIndex.length)
    .map((chunk) => ({ ...chunk, score: chunk.score * (chunk.blockKind === 'code' ? CODE_WEIGHT : 1) + BRIDGE_WEIGHT * (bridge.get(chunk.id) ?? 0) }))
    .sort((a, b) => b.score - a.score);
}

export type RetrievalScope = { topicSlug?: string; lessonSlug?: string };

const MAX_LOCAL = 2;
const MAX_PER_LESSON = 2;

/**
 * Picks excerpts for one question. The question alone is ranked across every lesson, so a
 * question about another topic finds that topic. Up to two excerpts come from what the reader
 * has open, so "this" still has context, and no other lesson takes more than two slots.
 * Free slots go to the open lesson in reading order, which answers "what does this explain?".
 */
export function retrieveForQuestion(question: string, scope: RetrievalScope, limit = 6): RankedChunk[] {
  const local = scope.topicSlug
    ? chunkIndex.filter((chunk) => chunk.topicSlug === scope.topicSlug && (!scope.lessonSlug || chunk.lessonSlug === scope.lessonSlug))
    : [];
  const picked: RankedChunk[] = [];
  const taken = new Set<string>();
  const perLesson = new Map<string, number>();
  const take = (chunk: RankedChunk, capped = true) => {
    const lessonKey = `${chunk.topicSlug}/${chunk.lessonSlug}`;
    if (taken.has(chunk.id) || picked.length >= limit) return;
    if (capped && (perLesson.get(lessonKey) ?? 0) >= MAX_PER_LESSON) return;
    taken.add(chunk.id);
    perLesson.set(lessonKey, (perLesson.get(lessonKey) ?? 0) + 1);
    picked.push(chunk);
  };

  const localRanked = searchChunks(question, MAX_LOCAL, local);
  // "How does this relate to X" may share no words with the open lesson; its summary anchors "this".
  const summary = local.find((chunk) => chunk.id.endsWith('/-1-0'));
  (localRanked.length ? localRanked : summary ? [{ ...summary, score: 0 }] : []).forEach((chunk) => take(chunk));
  for (const chunk of rankAcrossLessons(question, local[0])) take(chunk);
  for (const chunk of local) take({ ...chunk, score: 0 }, false);
  return picked;
}
