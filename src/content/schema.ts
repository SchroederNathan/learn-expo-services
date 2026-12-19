export const topicSlugs = [
  'foundations',
  'build',
  'update',
  'fingerprint',
  'repack',
  'workflows',
  'testing-and-devices',
  'submit-and-stores',
  'environment-variables',
  'hosting',
  'monitoring',
  'developer-tools',
  'advanced',
] as const;

export type TopicSlug = (typeof topicSlugs)[number];

export type Topic = {
  slug: TopicSlug;
  title: string;
  /** SF Symbol name, for example "arrow.triangle.2.circlepath". */
  symbol: string;
  summary: string;
  lessons: Lesson[];
};

export type Lesson = {
  /** Unique inside its topic. kebab-case. */
  slug: string;
  title: string;
  summary: string;
  minutes: number;
  blocks: Block[];
  sources: Source[];
};

export type Source = { title: string; url: string };

/**
 * Inline text in `paragraph`, `list`, `callout`, and diagram `detail` fields
 * supports **bold** and `code` only.
 */
export type Block =
  | { kind: 'heading'; text: string }
  | { kind: 'paragraph'; text: string }
  | { kind: 'list'; style: 'bullet' | 'number'; items: string[] }
  | { kind: 'callout'; tone: 'note' | 'tip' | 'warning'; title?: string; text: string }
  | { kind: 'code'; language: CodeLanguage; title?: string; code: string }
  | ({ kind: 'flow' } & FlowDiagram)
  | { kind: 'buildup'; title: string; frames: BuildupFrame[] }
  | ({ kind: 'sequence' } & SequenceDiagram)
  | ({ kind: 'chart' } & ChartSpec)
  | { kind: 'compare'; title?: string; columns: string[]; rows: CompareRow[] }
  | { kind: 'timeline'; title?: string; events: TimelineEvent[] }
  | { kind: 'tree'; title?: string; caption?: string; root: TreeNode };

export type BlockKind = Block['kind'];

export type CodeLanguage = 'bash' | 'json' | 'yaml' | 'ts' | 'tsx' | 'js' | 'swift' | 'kotlin' | 'text';

export type Tone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger';

/**
 * A directed acyclic graph. The renderer places each node in a layer by the
 * longest path from a root, and lays layers top to bottom. Keep at most 3
 * nodes in one layer so it fits a folded phone.
 */
export type FlowDiagram = {
  title?: string;
  caption?: string;
  nodes: FlowNode[];
  edges: FlowEdge[];
};

export type FlowNode = {
  id: string;
  label: string;
  detail?: string;
  symbol?: string;
  tone?: Tone;
};

export type FlowEdge = { from: string; to: string; label?: string };

/**
 * A series of diagrams. Each frame redraws the previous one and adds one part,
 * so the reader watches the system assemble.
 */
export type BuildupFrame = { caption: string; diagram: FlowDiagram };

export type SequenceDiagram = {
  title?: string;
  caption?: string;
  actors: { id: string; label: string; symbol?: string }[];
  messages: { from: string; to: string; label: string; reply?: boolean }[];
};

export type ChartSpec = {
  title: string;
  caption?: string;
  type: 'bar' | 'line' | 'area' | 'pie';
  unit?: string;
  /** Illustrative numbers must say so in the caption. */
  points: { x: string; y: number }[];
};

export type CompareRow = { label: string; cells: string[] };

export type TimelineEvent = { label: string; detail?: string; symbol?: string };

export type TreeNode = { label: string; detail?: string; symbol?: string; children?: TreeNode[] };
