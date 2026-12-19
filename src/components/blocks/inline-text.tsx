import { Text } from 'react-native';

import { colors } from '@/theme/colors';

type Props = { text: string; style?: object; maxFontSizeMultiplier?: number };

/** Renders the small inline vocabulary shared by lesson prose and diagram details. */
export function InlineText({ text, style, maxFontSizeMultiplier }: Props) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).filter(Boolean);
  return (
    <Text selectable maxFontSizeMultiplier={maxFontSizeMultiplier} style={style}>
      {parts.map((part, index) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <Text key={`${part}-${index}`} selectable style={{ fontWeight: '700' }}>{part.slice(2, -2)}</Text>;
        }
        if (part.startsWith('`') && part.endsWith('`')) {
          return <Text key={`${part}-${index}`} selectable style={{ fontFamily: 'Menlo', color: colors.indigo }}>{part.slice(1, -1)}</Text>;
        }
        return <Text key={`${part}-${index}`} selectable>{part}</Text>;
      })}
    </Text>
  );
}
