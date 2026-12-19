import { type Href, router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Children, type ReactNode } from 'react';
import { Pressable, Text, useWindowDimensions, View } from 'react-native';

import { colors } from '@/theme/colors';

export function GroupedSection({ children }: { children: ReactNode }) {
  const rows = Children.toArray(children);
  return (
    <View style={{ backgroundColor: colors.groupedRow, borderRadius: 26, borderCurve: 'continuous', overflow: 'hidden' }}>
      {rows.map((row, index) => (
        <View key={index}>
          {row}
          {index < rows.length - 1 ? <View style={{ height: 0.5, marginLeft: 60, backgroundColor: colors.separator }} /> : null}
        </View>
      ))}
    </View>
  );
}

export function GroupedRow({ href, leading, title, subtitle, meta }: { href: Href; leading: ReactNode; title: string; subtitle: string; meta?: string }) {
  // At accessibility text sizes the icon column takes width the title needs, as in native lists.
  const compact = useWindowDimensions().fontScale >= 1.6;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push(href)}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 12, paddingLeft: 16, paddingRight: 14, backgroundColor: pressed ? colors.separator : 'transparent' })}
    >
      {compact ? null : <View style={{ width: 30, alignItems: 'center' }}>{leading}</View>}
      <View style={{ flex: 1, gap: 2 }}>
        <Text maxFontSizeMultiplier={2.4} style={{ color: colors.label, fontSize: 17, fontWeight: '600' }}>{title}</Text>
        <Text style={{ color: colors.secondaryLabel, fontSize: 15, lineHeight: 20 }}>{subtitle}</Text>
        {meta ? <Text style={{ color: colors.tertiaryLabel, fontSize: 13, paddingTop: 2 }}>{meta}</Text> : null}
      </View>
      <SymbolView name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }} size={13} weight="semibold" tintColor={colors.tertiaryLabel} />
    </Pressable>
  );
}
