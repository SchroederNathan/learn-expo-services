import { getAvailabilityAsync, prepareAsync, type ModelAvailability } from 'expo-ai';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ActivityIndicator, Button, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { UnavailableState } from '@/components/chat/unavailable-state';
import { colors } from '@/theme/colors';

type ModelState = ModelAvailability | { status: 'checking' | 'preparing' | 'failed' };

function unavailableReason(reason: string) {
  switch (reason) {
    case 'unsupported-device':
      return 'This device does not support Apple Intelligence.';
    case 'intelligence-disabled':
      return 'Turn on Apple Intelligence in Settings to use Ask AI.';
    case 'unsupported-os':
      return 'Apple Foundation Models requires iOS 26 or later.';
    case 'model-unavailable':
      return 'Ask AI needs Gemini Nano through Android AICore. If your device supports it, give AICore time to finish setting up and check again.';
    case 'module-unavailable':
      return 'Open a new development build that includes expo-ai.';
    case 'browser-api-unavailable':
    case 'browser-model-unavailable':
      return 'This browser does not have an on-device language model available.';
    default:
      return 'The on-device model is unavailable right now.';
  }
}

export function ModelGate({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ModelState>({ status: 'checking' });
  const request = useRef<AbortController | null>(null);

  const checkModel = useCallback((download: boolean) => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    const result = download
      ? prepareAsync({ allowDownload: true, signal: controller.signal })
      : getAvailabilityAsync();
    result.then(
      (availability) => {
        if (!controller.signal.aborted) setState(availability);
      },
      () => {
        if (!controller.signal.aborted) setState({ status: 'failed' });
      },
    );
  }, []);

  useEffect(() => {
    checkModel(false);
    return () => request.current?.abort();
  }, [checkModel]);

  if (state.status === 'available') return children;

  const loading = state.status === 'checking' || state.status === 'preparing';
  const downloadable = state.status === 'downloadable';
  function retry() {
    setState({ status: downloadable ? 'preparing' : 'checking' });
    checkModel(downloadable);
  }

  return (
    <SafeAreaView collapsable={false} style={styles.screen}>
      {state.status === 'unavailable' ? (
        <UnavailableState
          reason={unavailableReason(state.reason)}
          onRetry={state.reason === 'model-unavailable' ? retry : undefined}
        />
      ) : (
        <View style={styles.content}>
          {loading && <ActivityIndicator color={colors.blue} />}
          {state.status === 'preparing' && <Text style={styles.text}>Downloading the on-device model…</Text>}
          {downloadable && <Text style={styles.text}>Download the language model to answer questions offline on this device.</Text>}
          {state.status === 'failed' && <Text style={styles.text}>Couldn’t connect to the on-device model.</Text>}
          {(state.status === 'downloading' || state.status === 'not-ready') && (
            <Text style={styles.text}>The on-device model is still downloading or preparing.</Text>
          )}
          {!loading && <Button title={downloadable ? 'Download model' : 'Check again'} onPress={retry} />}
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.systemBackground },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 },
  text: { fontSize: 16, color: colors.label, textAlign: 'center' },
});
