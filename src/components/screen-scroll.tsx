import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '@/theme/colors';

/** Inset the reading column while keeping scrolling edge to edge. */
export function ScreenScroll({ maxWidth, gap, grouped, children }: { maxWidth: number; gap: number; grouped?: boolean; children: ReactNode }) {
  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" style={{ backgroundColor: grouped ? colors.groupedBackground : colors.systemBackground }}>
      <SafeAreaView edges={['left', 'right']}>
        <View style={{ padding: 16, paddingBottom: 40, gap, maxWidth, width: '100%', alignSelf: 'center' }}>
          {children}
        </View>
      </SafeAreaView>
    </ScrollView>
  );
}
