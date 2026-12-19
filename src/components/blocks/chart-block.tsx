import { Text, View } from 'react-native';
import type { ChartSpec } from '@/content/schema';
import { colors } from '@/theme/colors';
import ChartNative from './chart-native';
import { cardStyle } from './shared';

export function ChartBlock({ spec }: { spec: ChartSpec }) {
  return (
    <View style={[cardStyle, { gap: 8 }]}>
      <Text selectable style={{ color: colors.label, fontSize: 18, fontWeight: '700' }}>{spec.title}</Text>
      <ChartNative spec={spec} />
      {spec.unit ? <Text selectable style={{ color: colors.tertiaryLabel, fontSize: 12 }}>{spec.unit}</Text> : null}
      {spec.caption ? <Text selectable style={{ color: colors.secondaryLabel, fontSize: 14, lineHeight: 20 }}>{spec.caption}</Text> : null}
    </View>
  );
}
