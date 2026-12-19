import type { ComponentType } from 'react';
import type { Block, BlockKind } from '@/content/schema';
import { BuildupBlock } from './buildup-block';
import { CalloutBlock, CodeBlock, CompareBlock, HeadingBlock, ListBlock, ParagraphBlock, TimelineBlock, TreeBlock } from './basic-blocks';
import { ChartBlock } from './chart-block';
import { FlowBlock } from './flow-block';
import { SequenceBlock } from './sequence-block';

export type BlockRendererProps = { block: Block };
type Renderer = ComponentType<BlockRendererProps>;
type Kind<K extends BlockKind> = Extract<Block, { kind: K }>;

const renderers: Record<BlockKind, Renderer> = {
  heading: ({ block }) => <HeadingBlock text={(block as Kind<'heading'>).text} />,
  paragraph: ({ block }) => <ParagraphBlock text={(block as Kind<'paragraph'>).text} />,
  list: ({ block }) => <ListBlock style={(block as Kind<'list'>).style} items={(block as Kind<'list'>).items} />,
  callout: ({ block }) => { const item = block as Kind<'callout'>; return <CalloutBlock tone={item.tone} title={item.title} text={item.text} />; },
  code: ({ block }) => { const item = block as Kind<'code'>; return <CodeBlock language={item.language} title={item.title} code={item.code} />; },
  flow: ({ block }) => <FlowBlock diagram={block as Kind<'flow'>} />,
  buildup: ({ block }) => { const item = block as Kind<'buildup'>; return <BuildupBlock title={item.title} frames={item.frames} />; },
  sequence: ({ block }) => <SequenceBlock diagram={block as Kind<'sequence'>} />,
  chart: ({ block }) => <ChartBlock spec={block as Kind<'chart'>} />,
  compare: ({ block }) => { const item = block as Kind<'compare'>; return <CompareBlock title={item.title} columns={item.columns} rows={item.rows} />; },
  timeline: ({ block }) => { const item = block as Kind<'timeline'>; return <TimelineBlock title={item.title} events={item.events} />; },
  tree: ({ block }) => { const item = block as Kind<'tree'>; return <TreeBlock title={item.title} caption={item.caption} root={item.root} />; },
};

export function BlockRenderer({ block }: { block: Block }) {
  const Renderer = renderers[block.kind];
  return <Renderer block={block} />;
}

export function LessonBlocks({ blocks }: { blocks: Block[] }) {
  return blocks.map((block, index) => <BlockRenderer key={`${block.kind}-${index}`} block={block} />);
}

export { renderers as blockRenderers };
