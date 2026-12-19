import { GlassView, isGlassEffectAPIAvailable } from 'expo-glass-effect';
import { SymbolView } from 'expo-symbols';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { colors } from '@/theme/colors';

/** Height of the pill with one line of text. The chat screen pads its content by this much. */
export const COMPOSER_MIN_HEIGHT = 48;

const GLASS = process.env.EXPO_OS === 'ios' && isGlassEffectAPIAvailable();

type Props = {
  value: string;
  onChangeText: (value: string) => void;
  onSubmit: () => void;
  disabled?: boolean;
  placeholder: string;
};

/** A fully rounded Liquid Glass input with the send button inside it, on the trailing edge. */
export function ChatComposer({ value, onChangeText, onSubmit, disabled = false, placeholder }: Props) {
  const canSend = value.trim().length > 0 && !disabled;
  return (
    <Surface>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmit}
        submitBehavior="submit"
        placeholder={placeholder}
        placeholderTextColor={colors.secondaryLabel}
        returnKeyType="send"
        enablesReturnKeyAutomatically
        multiline
        maxLength={800}
        editable={!disabled}
        accessibilityLabel="Question"
        style={styles.input}
      />
      <Pressable
        disabled={!canSend}
        accessibilityRole="button"
        accessibilityLabel="Send question"
        accessibilityState={{ disabled: !canSend }}
        onPress={onSubmit}
        hitSlop={6}
        style={({ pressed }) => [styles.send, { backgroundColor: canSend ? colors.blue : colors.tertiaryLabel, opacity: pressed ? 0.7 : 1 }]}
      >
        <SymbolView name={{ ios: 'arrow.up', android: 'arrow_upward', web: 'arrow_upward' }} size={16} weight="bold" tintColor="#ffffff" />
      </Pressable>
    </Surface>
  );
}

function Surface({ children }: { children: ReactNode }) {
  if (GLASS) {
    return (
      <GlassView isInteractive glassEffectStyle="regular" style={styles.pill}>
        {children}
      </GlassView>
    );
  }
  return <View style={[styles.pill, styles.fallback]}>{children}</View>;
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    minHeight: COMPOSER_MIN_HEIGHT,
    borderRadius: COMPOSER_MIN_HEIGHT / 2,
    borderCurve: 'continuous',
    paddingLeft: 18,
    paddingRight: 6,
    paddingVertical: 6,
    gap: 8,
  },
  fallback: {
    backgroundColor: colors.secondarySystemBackground,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.separator,
  },
  input: {
    flex: 1,
    maxHeight: 120,
    color: colors.label,
    fontSize: 17,
    lineHeight: 22,
    paddingTop: 7,
    paddingBottom: 7,
  },
  send: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
