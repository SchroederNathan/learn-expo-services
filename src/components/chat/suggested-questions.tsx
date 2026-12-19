import { SymbolView } from 'expo-symbols';
import { Pressable, Text, View } from 'react-native';

import { colors } from '@/theme/colors';

type Props = {
  questions: string[];
  onSelect: (question: string) => void;
};

export function SuggestedQuestions({ questions, onSelect }: Props) {
  return (
    <View style={{ alignSelf: 'stretch', backgroundColor: colors.secondarySystemBackground, borderRadius: 20, borderCurve: 'continuous', overflow: 'hidden' }}>
      {questions.map((question, index) => (
        <Pressable
          key={question}
          accessibilityRole="button"
          onPress={() => onSelect(question)}
          style={({ pressed }) => ({
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
            paddingHorizontal: 14,
            paddingVertical: 12,
            borderTopWidth: index === 0 ? 0 : 0.5,
            borderTopColor: colors.separator,
            backgroundColor: pressed ? colors.separator : 'transparent',
          })}
        >
          <SymbolView name={{ ios: 'sparkle', android: 'auto_awesome', web: 'auto_awesome' }} size={14} tintColor={colors.blue} />
          <Text style={{ flex: 1, color: colors.label, fontSize: 15, lineHeight: 20 }}>{question}</Text>
        </Pressable>
      ))}
    </View>
  );
}
