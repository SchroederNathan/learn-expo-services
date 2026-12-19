import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { useColorScheme } from 'react-native';
import { KeyboardProvider } from 'react-native-keyboard-controller';

export default function RootLayout() {
  // The navigation theme colors the native header, so it must follow the system appearance.
  const scheme = useColorScheme();
  return (
    <KeyboardProvider>
      <ThemeProvider value={scheme === 'dark' ? DarkTheme : DefaultTheme}>
        <Stack
          screenOptions={{
            headerLargeTitleEnabled: true,
            headerBackButtonDisplayMode: 'minimal',
            headerShadowVisible: false,
            headerLargeTitleShadowVisible: false,
          }}
        >
          <Stack.Screen name="index" options={{ title: 'Learn Expo Services' }} />
          <Stack.Screen name="[topic]" options={{ title: 'Topic' }} />
          <Stack.Screen
            name="[topic]/[lesson]"
            options={({ route }) => {
              const fromChat = route.params && 'from' in route.params && route.params.from === 'chat';
              return {
                title: 'Lesson',
                headerLargeTitleEnabled: false,
                // Keep the chat sheet underneath a cited lesson so the reader can return to the answer.
                presentation: process.env.EXPO_OS === 'ios' && fromChat ? 'modal' : undefined,
              };
            }}
          />
          <Stack.Screen
            name="chat"
            options={{
              // Android's half-height sheet can clip the bottom-aligned chat composer.
              presentation: process.env.EXPO_OS === 'android' ? 'card' : 'formSheet',
              sheetGrabberVisible: true,
              sheetAllowedDetents: [0.5, 1],
              title: 'Ask AI',
              headerLargeTitleEnabled: false,
            }}
          />
        </Stack>
      </ThemeProvider>
    </KeyboardProvider>
  );
}
