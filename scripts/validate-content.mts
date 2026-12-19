// Usage: node scripts/validate-content.mts [topic-slug ...]
import { readdirSync } from 'node:fs';
import { basename, join } from 'node:path';

import { topicSlugs } from '../src/content/schema.ts';
import { flowLayers } from '../src/content/flow-layout.ts';
import type { Block, FlowDiagram, Lesson, Topic } from '../src/content/schema.ts';

const VISUAL_KINDS = new Set<Block['kind']>(['flow', 'buildup', 'sequence', 'chart', 'compare', 'timeline', 'tree']);
const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const MAX_NODES_PER_LAYER = 3;
const MAX_NODE_LABEL = 28;
const MAX_PARAGRAPH = 600;
const MIN_LESSONS = 3;

const topicsDir = join(import.meta.dirname, '../src/content/topics');
const requested = process.argv.slice(2);
const files = readdirSync(topicsDir)
  .filter((file) => file.endsWith('.ts'))
  .filter((file) => requested.length === 0 || requested.includes(basename(file, '.ts')));

let errorCount = 0;
const expected = requested.length ? requested : topicSlugs;
for (const slug of expected) {
  if (!files.includes(`${slug}.ts`)) {
    console.error(`Missing topic: ${slug}`);
    errorCount++;
  }
}

for (const file of files) {
  const slug = basename(file, '.ts');
  const topic: Topic = (await import(join(topicsDir, file))).default;
  const errors = validateTopic(slug, topic);
  errorCount += errors.length;
  const status = errors.length > 0 ? 'FAIL' : topic.lessons.length === 0 ? 'PENDING' : 'OK';
  console.log(`${status} ${slug} (${topic.lessons.length} lessons)`);
  for (const error of errors) console.log(`  - ${error}`);
}

process.exit(errorCount > 0 ? 1 : 0);

function validateTopic(slug: string, topic: Topic): string[] {
  const errors: string[] = [];
  if (topic.slug !== slug) errors.push(`slug '${topic.slug}' must match file name '${slug}'`);
  if (!(topicSlugs as readonly string[]).includes(topic.slug)) errors.push(`slug '${topic.slug}' is not in topicSlugs`);
  if (JSON.stringify(topic).includes('\u2014')) errors.push('contains an em dash, rewrite as two sentences');
  if (topic.lessons.length < MIN_LESSONS) errors.push(`needs at least ${MIN_LESSONS} lessons`);

  const lessonSlugs = new Set<string>();
  for (const lesson of topic.lessons) {
    const at = `${lesson.slug}`;
    if (!KEBAB.test(lesson.slug)) errors.push(`${at}: slug must be kebab-case`);
    if (lessonSlugs.has(lesson.slug)) errors.push(`${at}: duplicate lesson slug`);
    lessonSlugs.add(lesson.slug);
    errors.push(...validateLesson(lesson).map((error) => `${at}: ${error}`));
  }
  return errors;
}

function validateLesson(lesson: Lesson): string[] {
  const errors: string[] = [];
  if (lesson.minutes <= 0) errors.push('minutes must be positive');
  if (lesson.sources.length === 0) errors.push('needs at least one source');
  for (const source of lesson.sources) {
    if (!/^https:\/\/docs\.expo\.dev\/[a-zA-Z0-9_./-]+\.md(?:#[a-zA-Z0-9_-]+)?$/.test(source.url) ||
        source.url.includes('..') || new URL(source.url).href !== source.url) {
      errors.push('sources must link directly to public Expo documentation');
    }
  }
  if (!lesson.blocks.some((block) => VISUAL_KINDS.has(block.kind))) errors.push('needs at least one visual block');
  if (lesson.blocks[0]?.kind === 'heading') errors.push('must not open with a heading (the screen title is the heading)');
  lesson.blocks.forEach((block, index) => {
    errors.push(...validateBlock(block).map((error) => `block ${index} (${block.kind}): ${error}`));
  });
  return errors;
}

function validateBlock(block: Block): string[] {
  switch (block.kind) {
    case 'heading':
      return block.text.length > 60 ? ['heading longer than 60 characters'] : [];
    case 'paragraph':
      return [
        ...inlineErrors(block.text),
        ...(block.text.length > MAX_PARAGRAPH ? [`paragraph longer than ${MAX_PARAGRAPH} characters, split it`] : []),
      ];
    case 'list':
      return [...(block.items.length === 0 ? ['list is empty'] : []), ...block.items.flatMap(inlineErrors)];
    case 'callout':
      return inlineErrors(block.text);
    case 'code':
      return block.code.trim().length === 0 ? ['code is empty'] : [];
    case 'flow':
      return validateFlow(block);
    case 'buildup':
      return validateBuildup(block.frames.map((frame) => frame.diagram));
    case 'sequence': {
      const actors = new Set(block.actors.map((actor) => actor.id));
      const errors = block.actors.length > 4 ? ['at most 4 actors fit a folded phone'] : [];
      for (const message of block.messages) {
        if (!actors.has(message.from) || !actors.has(message.to)) {
          errors.push(`message '${message.label}' references an unknown actor`);
        }
      }
      return errors;
    }
    case 'chart':
      return block.points.length < 2 ? ['chart needs at least 2 points'] : [];
    case 'compare':
      return block.rows
        .filter((row) => row.cells.length !== block.columns.length)
        .map((row) => `row '${row.label}' has ${row.cells.length} cells but there are ${block.columns.length} columns`);
    case 'timeline':
      return block.events.length < 2 ? ['timeline needs at least 2 events'] : [];
    case 'tree':
      return [];
  }
}

function validateBuildup(diagrams: FlowDiagram[]): string[] {
  const errors = diagrams.length < 2 ? ['buildup needs at least 2 frames'] : [];
  diagrams.forEach((diagram, index) => {
    errors.push(...validateFlow(diagram).map((error) => `frame ${index}: ${error}`));
    const previous = diagrams[index - 1];
    if (!previous) return;
    const ids = new Set(diagram.nodes.map((node) => node.id));
    const dropped = previous.nodes.filter((node) => !ids.has(node.id)).map((node) => node.id);
    if (dropped.length > 0) errors.push(`frame ${index}: drops nodes from the previous frame: ${dropped.join(', ')}`);
    if (diagram.nodes.length + diagram.edges.length <= previous.nodes.length + previous.edges.length) {
      errors.push(`frame ${index}: must add at least one node or edge`);
    }
  });
  return errors;
}

function validateFlow(diagram: FlowDiagram): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();
  for (const node of diagram.nodes) {
    if (ids.has(node.id)) errors.push(`duplicate node id '${node.id}'`);
    ids.add(node.id);
    if (node.label.length > MAX_NODE_LABEL) errors.push(`node label '${node.label}' longer than ${MAX_NODE_LABEL}`);
  }
  for (const edge of diagram.edges) {
    if (!ids.has(edge.from) || !ids.has(edge.to)) errors.push(`edge ${edge.from} -> ${edge.to} references an unknown node`);
  }
  if (errors.length > 0) return errors;

  const layers = flowLayers(diagram);
  if (!layers) return ['edges form a cycle, flows must be acyclic'];
  const counts = new Map<number, number>();
  for (const layer of layers.values()) counts.set(layer, (counts.get(layer) ?? 0) + 1);
  for (const [layer, count] of counts) {
    if (count > MAX_NODES_PER_LAYER) errors.push(`layer ${layer} has ${count} nodes, max ${MAX_NODES_PER_LAYER}`);
  }
  return errors;
}

function inlineErrors(text: string): string[] {
  const errors: string[] = [];
  if ((text.match(/\*\*/g)?.length ?? 0) % 2 !== 0) errors.push(`unbalanced ** in '${text.slice(0, 40)}...'`);
  if ((text.match(/`/g)?.length ?? 0) % 2 !== 0) errors.push(`unbalanced backtick in '${text.slice(0, 40)}...'`);
  return errors;
}
