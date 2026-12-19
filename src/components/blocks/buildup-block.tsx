import { useMemo, useState } from 'react';
import { Text, View } from 'react-native';

import type { BuildupFrame } from '@/content/schema';
import { colors } from '@/theme/colors';
import BuildupControl from './buildup-control';
import { FlowBlock } from './flow-block';
import { InlineText } from './inline-text';
import { cardStyle } from './shared';

export function BuildupBlock({ title, frames }: { title: string; frames: BuildupFrame[] }) {
  const [step, setStep] = useState(0);
  const frame = frames[step];
  const previous = frames[step - 1];
  const added = useMemo(() => {
    const before = new Set(previous?.diagram.nodes.map((node) => node.id));
    return new Set(frame.diagram.nodes.filter((node) => !before.has(node.id)).map((node) => node.id));
  }, [frame, previous]);

  return (
    <View style={[cardStyle, { padding: 14, gap: 12 }]}>
      <Text selectable style={{ color: colors.label, fontSize: 17, fontWeight: '700' }}>{title}</Text>
      <BuildupControl value={step} max={frames.length - 1} onChange={setStep} />
      <FlowBlock diagram={{ ...frame.diagram, title: undefined }} highlightNodeIds={step > 0 ? added : undefined} bare />
      <InlineText text={frame.caption} style={{ color: colors.secondaryLabel, fontSize: 15, lineHeight: 21 }} />
    </View>
  );
}
