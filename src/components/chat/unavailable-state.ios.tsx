import { Host } from '@expo/ui';
import { ContentUnavailableView } from '@expo/ui/swift-ui';
import { StyleSheet, View } from 'react-native';

type Props = {
  reason: string;
};

export function UnavailableState({ reason }: Props) {
  return (
    <View style={styles.container}>
      <Host matchContents style={styles.host}>
        <ContentUnavailableView
          title="On-device AI unavailable"
          systemImage="sparkles"
          description={reason}
        />
      </Host>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center' },
  host: { minHeight: 190 },
});
