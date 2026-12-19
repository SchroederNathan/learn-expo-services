import { Text, View } from 'react-native';
import type { ChartSpec } from '@/content/schema';
import { colors } from '@/theme/colors';

export default function ChartNative({ spec }: { spec: ChartSpec }) {
  const max = Math.max(1, ...spec.points.map((point) => point.y));
  return (
    <View style={{ height: 220, padding: 12, gap: 8, justifyContent: 'flex-end' }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', flex: 1, gap: 8 }}>
        {spec.points.map((point) => <View key={point.x} style={{ flex: 1, height: `${Math.max(8, point.y / max * 100)}%`, backgroundColor: colors.blue, borderRadius: 5, minWidth: 12 }} />)}
      </View>
      <View style={{ flexDirection: 'row', gap: 8 }}>{spec.points.map((point) => <Text selectable key={`label-${point.x}`} numberOfLines={1} style={{ flex: 1, color: colors.secondaryLabel, fontSize: 10, textAlign: 'center' }}>{point.x}</Text>)}</View>
    </View>
  );
}
