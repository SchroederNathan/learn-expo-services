import { Button, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme/colors';

type Props = {
  reason: string;
  onRetry?: () => void;
};

export function UnavailableState({ reason, onRetry }: Props) {
  return (
    <View style={styles.container}>
      <Text selectable style={styles.title}>On-device AI unavailable</Text>
      <Text selectable style={styles.reason}>{reason}</Text>
      {onRetry && <Button title="Check again" onPress={onRetry} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, gap: 8 },
  title: { color: colors.label, fontSize: 20, fontWeight: '600', textAlign: 'center' },
  reason: { color: colors.secondaryLabel, fontSize: 15, lineHeight: 21, textAlign: 'center' },
});
