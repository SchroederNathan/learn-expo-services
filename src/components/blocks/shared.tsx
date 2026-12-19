import { Pressable, type ViewStyle } from 'react-native';

import { colors } from '@/theme/colors';

export const cardStyle: ViewStyle = {
  backgroundColor: colors.secondarySystemBackground,
  borderRadius: 18,
  borderCurve: 'continuous',
  padding: 16,
};

export const toneBackgrounds = {
  neutral: colors.secondarySystemBackground,
  accent: 'rgba(0, 122, 255, 0.12)',
  success: 'rgba(52, 199, 89, 0.14)',
  warning: 'rgba(255, 149, 0, 0.16)',
  danger: 'rgba(255, 59, 48, 0.14)',
} as const;

export function BlockPressable({ children, onPress, style }: { children: React.ReactNode; onPress?: () => void; style?: ViewStyle }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [style, { opacity: pressed ? 0.72 : 1 }]}
      accessibilityRole={onPress ? 'button' : undefined}
    >
      {children}
    </Pressable>
  );
}
