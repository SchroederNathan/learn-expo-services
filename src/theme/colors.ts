import { Platform } from 'react-native';
import { Color } from 'expo-router';

export const colors = {
  label: Platform.select({ ios: Color.ios.label, android: Color.android.dynamic.onSurface, default: '#101014' })!,
  secondaryLabel: Platform.select({ ios: Color.ios.secondaryLabel, android: Color.android.dynamic.onSurfaceVariant, default: '#5f6068' })!,
  tertiaryLabel: Platform.select({ ios: Color.ios.tertiaryLabel, android: Color.android.dynamic.outline, default: '#8a8b93' })!,
  separator: Platform.select({ ios: Color.ios.separator, android: Color.android.dynamic.outlineVariant, default: '#d7d7dc' })!,
  systemBackground: Platform.select({ ios: Color.ios.systemBackground, android: Color.android.dynamic.background, default: '#ffffff' })!,
  secondarySystemBackground: Platform.select({ ios: Color.ios.secondarySystemBackground, android: Color.android.dynamic.surfaceVariant, default: '#f2f2f7' })!,
  tertiarySystemBackground: Platform.select({ ios: Color.ios.tertiarySystemBackground, android: Color.android.dynamic.surfaceContainer, default: '#ffffff' })!,
  groupedBackground: Platform.select({ ios: Color.ios.systemGroupedBackground, android: Color.android.dynamic.surfaceContainerLow, default: '#f2f2f7' })!,
  groupedRow: Platform.select({ ios: Color.ios.secondarySystemGroupedBackground, android: Color.android.dynamic.surfaceContainerHighest, default: '#ffffff' })!,
  blue: Platform.select({ ios: Color.ios.systemBlue, android: Color.android.dynamic.primary, default: '#007aff' })!,
  indigo: Platform.select({ ios: Color.ios.systemIndigo, android: Color.android.dynamic.primary, default: '#5856d6' })!,
  green: Platform.select({ ios: Color.ios.systemGreen, android: Color.android.dynamic.tertiary, default: '#34c759' })!,
  orange: Platform.select({ ios: Color.ios.systemOrange, android: Color.android.dynamic.secondary, default: '#ff9500' })!,
  red: Platform.select({ ios: Color.ios.systemRed, android: Color.android.dynamic.error, default: '#ff3b30' })!,
  purple: Platform.select({ ios: Color.ios.systemPurple, android: Color.android.dynamic.primary, default: '#af52de' })!,
  yellow: Platform.select({ ios: Color.ios.systemYellow, android: Color.android.dynamic.secondary, default: '#ffcc00' })!,
  teal: Platform.select({ ios: Color.ios.systemTeal, android: Color.android.dynamic.tertiary, default: '#30b0c7' })!,
} as const;

export const toneColors = {
  neutral: colors.secondaryLabel,
  accent: colors.blue,
  success: colors.green,
  warning: colors.orange,
  danger: colors.red,
} as const;
