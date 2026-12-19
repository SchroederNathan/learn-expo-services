import { Link, Stack, router } from 'expo-router';

import { colors } from '@/theme/colors';

export function AskAIToolbar() {
  if (process.env.EXPO_OS !== 'ios') {
    return (
      <Stack.Toolbar placement="right" asChild>
        <Link href="/chat" style={{ color: colors.blue, padding: 12, fontWeight: '600' }}>Ask AI</Link>
      </Stack.Toolbar>
    );
  }

  return (
    <Stack.Toolbar placement="right">
      <Stack.Toolbar.Button
        icon="sparkles"
        accessibilityLabel="Ask AI"
        onPress={() => router.push('/chat')}
      />
    </Stack.Toolbar>
  );
}
