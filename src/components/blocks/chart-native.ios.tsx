import { Host } from '@expo/ui';
import { Chart } from '@expo/ui/swift-ui';
import type { ChartSpec } from '@/content/schema';
import { colors } from '@/theme/colors';

export default function ChartNative({ spec }: { spec: ChartSpec }) {
  return (
    <Host style={{ height: 240, width: '100%' }}>
      <Chart
        data={spec.points}
        type={spec.type}
        showGrid
        animate
        showLegend={spec.type === 'bar' || spec.type === 'pie'}
        lineStyle={{ color: colors.blue, width: 3, pointStyle: 'circle', pointSize: 6 }}
        areaStyle={{ color: colors.blue }}
        barStyle={{ cornerRadius: 7 }}
        pieStyle={{ innerRadius: spec.type === 'pie' ? 0.45 : 0, angularInset: 2 }}
      />
    </Host>
  );
}
