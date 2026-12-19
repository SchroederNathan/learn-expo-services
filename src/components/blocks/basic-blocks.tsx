import { useState } from 'react';
import { type SFSymbol, SymbolView } from 'expo-symbols';
import { ScrollView, Text, useWindowDimensions, View } from 'react-native';
import type { CodeLanguage, CompareRow, TimelineEvent, TreeNode } from '@/content/schema';
import { colors } from '@/theme/colors';
import { InlineText } from './inline-text';
import { cardStyle, toneBackgrounds } from './shared';

export function HeadingBlock({ text }: { text: string }) {
  return <Text selectable style={{ color: colors.label, fontSize: 22, fontWeight: '700', lineHeight: 28, marginTop: 12 }}>{text}</Text>;
}

export function ParagraphBlock({ text }: { text: string }) {
  return <InlineText text={text} style={{ color: colors.label, fontSize: 17, lineHeight: 26 }} />;
}

export function ListBlock({ style, items }: { style: 'bullet' | 'number'; items: string[] }) {
  return (
    <View style={{ gap: 12 }}>
      {items.map((item, index) => (
        <View key={`${item}-${index}`} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
          <Text selectable style={{ color: colors.blue, fontSize: 17, fontWeight: '700', width: 22, lineHeight: 26 }}>{style === 'bullet' ? '•' : `${index + 1}.`}</Text>
          <View style={{ flex: 1 }}><InlineText text={item} style={{ color: colors.label, fontSize: 17, lineHeight: 26 }} /></View>
        </View>
      ))}
    </View>
  );
}

const calloutMeta = {
  note: { icon: 'ⓘ', color: colors.blue },
  tip: { icon: '✦', color: colors.green },
  warning: { icon: '⚠', color: colors.orange },
} as const;

export function CalloutBlock({ tone, title, text }: { tone: 'note' | 'tip' | 'warning'; title?: string; text: string }) {
  const meta = calloutMeta[tone];
  return (
    <View style={[cardStyle, { backgroundColor: toneBackgrounds[tone === 'note' ? 'accent' : tone === 'tip' ? 'success' : 'warning'], gap: 8 }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Text selectable style={{ color: meta.color, fontSize: 18 }}>{meta.icon}</Text>
        {title ? <Text selectable style={{ color: colors.label, fontSize: 16, fontWeight: '700' }}>{title}</Text> : null}
      </View>
      <InlineText text={text} style={{ color: colors.label, fontSize: 16, lineHeight: 23 }} />
    </View>
  );
}

export function CodeBlock({ language, title, code }: { language: CodeLanguage; title?: string; code: string }) {
  return (
    <View style={[cardStyle, { padding: 0, overflow: 'hidden', backgroundColor: '#17181c' }]}>
      <View style={{ paddingHorizontal: 14, paddingVertical: 10, backgroundColor: '#24262d', flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: 12, rowGap: 2 }}>
        <Text selectable style={{ flexShrink: 1, color: '#f1f2f4', fontSize: 13, fontWeight: '600' }}>{title ?? language}</Text>
        <Text selectable style={{ color: '#a4a8b3', fontSize: 12 }}>Select to copy</Text>
      </View>
      <ScrollView horizontal contentContainerStyle={{ padding: 14 }} showsHorizontalScrollIndicator={false}>
        <Text selectable style={{ color: '#f1f2f4', fontFamily: 'Menlo', fontSize: 14, lineHeight: 21 }}>{code}</Text>
      </ScrollView>
    </View>
  );
}

export function CompareBlock({ title, columns, rows }: { title?: string; columns: string[]; rows: CompareRow[] }) {
  const [available, setAvailable] = useState(0);
  const { fontScale } = useWindowDimensions();
  // At accessibility text sizes columns would split words, so stack each row instead.
  if (fontScale >= 1.6) {
    return (
      <View style={{ gap: 10 }}>
        {title ? <Text selectable style={{ fontSize: 18, fontWeight: '700', color: colors.label }}>{title}</Text> : null}
        {rows.map((row) => (
          <View key={row.label} style={[cardStyle, { padding: 14, gap: 6 }]}>
            <Text selectable style={{ fontSize: 16, fontWeight: '700', color: colors.label }}>{row.label}</Text>
            {row.cells.map((cell, index) => (
              <Text selectable key={`${row.label}-${index}`} style={{ fontSize: 15, color: colors.secondaryLabel }}>
                <Text style={{ fontWeight: '600', color: colors.label }}>{columns[index]}: </Text>
                {cell}
              </Text>
            ))}
          </View>
        ))}
      </View>
    );
  }
  // Share the measured width between the columns; scroll sideways only when they cannot fit.
  const labelWidth = Math.max(112, Math.min(170, available * 0.34));
  const columnWidth = Math.max(104, (available - labelWidth - 2) / Math.max(1, columns.length));
  const tableWidth = labelWidth + columns.length * columnWidth + 2;
  return (
    <View style={{ gap: 10 }} onLayout={(event) => setAvailable(event.nativeEvent.layout.width)}>
      {title ? <Text selectable style={{ fontSize: 18, fontWeight: '700', color: colors.label }}>{title}</Text> : null}
      {available > 0 ? (
        <ScrollView horizontal scrollEnabled={tableWidth > available + 1} showsHorizontalScrollIndicator={tableWidth > available + 1}>
          <View style={{ width: tableWidth, borderRadius: 14, borderCurve: 'continuous', overflow: 'hidden', borderWidth: 1, borderColor: colors.separator }}>
            <View style={{ flexDirection: 'row', backgroundColor: colors.secondarySystemBackground }}>
              <Text style={{ width: labelWidth, padding: 12 }}> </Text>
              {columns.map((column) => <Text selectable key={column} style={{ width: columnWidth, padding: 12, fontWeight: '700', color: colors.label }}>{column}</Text>)}
            </View>
            {rows.map((row) => (
              <View key={row.label} style={{ flexDirection: 'row', borderTopWidth: 1, borderColor: colors.separator }}>
                <Text selectable style={{ width: labelWidth, padding: 12, fontWeight: '600', color: colors.label }}>{row.label}</Text>
                {row.cells.map((cell, index) => <Text selectable key={`${row.label}-${index}`} style={{ width: columnWidth, padding: 12, color: colors.secondaryLabel, lineHeight: 20 }}>{cell}</Text>)}
              </View>
            ))}
          </View>
        </ScrollView>
      ) : null}
    </View>
  );
}

export function TimelineBlock({ title, events }: { title?: string; events: TimelineEvent[] }) {
  return (
    <View style={{ gap: 10 }}>
      {title ? <Text selectable style={{ fontSize: 18, fontWeight: '700', color: colors.label }}>{title}</Text> : null}
      <View style={{ gap: 0 }}>
        {events.map((event, index) => (
          <View key={`${event.label}-${index}`} style={{ flexDirection: 'row', gap: 14, minHeight: 64 }}>
            <View style={{ alignItems: 'center', width: 24 }}>
              <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: colors.blue, marginTop: 5 }} />
              {index < events.length - 1 ? <View style={{ width: 2, flex: 1, backgroundColor: colors.separator }} /> : null}
            </View>
            <View style={{ flex: 1, paddingBottom: 18, gap: 4 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                {event.symbol ? <SymbolView name={event.symbol as SFSymbol} size={16} tintColor={colors.blue} /> : null}
                <Text selectable style={{ flexShrink: 1, color: colors.label, fontSize: 16, fontWeight: '700' }}>{event.label}</Text>
              </View>
              {event.detail ? <InlineText text={event.detail} style={{ color: colors.secondaryLabel, fontSize: 15, lineHeight: 21 }} /> : null}
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

function TreeBranch({ node, depth }: { node: TreeNode; depth: number }) {
  return (
    <View style={{ marginLeft: depth * 18, gap: 5 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <View style={{ width: 20, alignItems: 'center' }}>
          {node.symbol ? (
            <SymbolView name={node.symbol as SFSymbol} size={17} tintColor={colors.indigo} fallback={<Text style={{ color: colors.indigo, fontSize: 16 }}>•</Text>} />
          ) : (
            <Text style={{ color: colors.indigo, fontSize: 16 }}>•</Text>
          )}
        </View>
        <Text selectable style={{ color: colors.label, fontSize: 16, fontWeight: depth === 0 ? '700' : '600' }}>{node.label}</Text>
      </View>
      {node.detail ? <InlineText text={node.detail} style={{ color: colors.secondaryLabel, fontSize: 14, lineHeight: 20, marginLeft: 28 }} /> : null}
      {node.children?.map((child) => <TreeBranch key={child.label} node={child} depth={depth + 1} />)}
    </View>
  );
}

export function TreeBlock({ title, caption, root }: { title?: string; caption?: string; root: TreeNode }) {
  return (
    <View style={[cardStyle, { gap: 10 }]}>
      {title ? <Text selectable style={{ color: colors.label, fontSize: 18, fontWeight: '700' }}>{title}</Text> : null}
      <TreeBranch node={root} depth={0} />
      {caption ? <Text selectable style={{ color: colors.secondaryLabel, fontSize: 14, lineHeight: 20 }}>{caption}</Text> : null}
    </View>
  );
}
