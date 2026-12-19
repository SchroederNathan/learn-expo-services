import { useState } from 'react';
import { Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import Svg, { G, Line, Polygon } from 'react-native-svg';

import type { SequenceDiagram } from '@/content/schema';
import { colors } from '@/theme/colors';
import { InlineText } from './inline-text';
import { cardStyle } from './shared';

export function SequenceBlock({ diagram }: { diagram: SequenceDiagram }) {
  // Use the available card width after safe area and column insets.
  const [width, setWidth] = useState(0);
  const side = 8;
  const columnWidth = (width - side * 2) / Math.max(1, diagram.actors.length);
  const actorY = 10;
  const firstMessageY = 86;
  const rowHeight = 52;
  const height = firstMessageY + Math.max(1, diagram.messages.length) * rowHeight + 18;
  const xFor = (index: number) => side + columnWidth * index + columnWidth / 2;
  const actorIndex = new Map(diagram.actors.map((actor, index) => [actor.id, index]));
  return (
    <View style={[cardStyle, { padding: 14, gap: 10 }]}>
      {diagram.title ? (
        <Text selectable style={{ color: colors.label, fontSize: 18, fontWeight: '700' }}>
          {diagram.title}
        </Text>
      ) : null}
      <View style={{ height }} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
        {width > 0 ? (
          <>
            <Svg width={width} height={height} style={{ position: 'absolute' }}>
              {diagram.actors.map((actor, index) => (
                <Line key={actor.id} x1={xFor(index)} y1={actorY + 46} x2={xFor(index)} y2={height} stroke="#8e8e93" strokeWidth={1} strokeDasharray="4,4" />
              ))}
              {diagram.messages.map((message, index) => {
                const from = actorIndex.get(message.from);
                const to = actorIndex.get(message.to);
                if (from === undefined || to === undefined) return null;
                const x1 = xFor(from);
                const x2 = xFor(to);
                const y = firstMessageY + index * rowHeight;
                const dir = x2 >= x1 ? 1 : -1;
                return (
                  <G key={`message-arrow-${index}`}>
                    <Line x1={x1} y1={y} x2={x2 - dir * 8} y2={y} stroke={message.reply ? '#8e8e93' : '#007aff'} strokeWidth={1.7} strokeDasharray={message.reply ? '5,4' : undefined} />
                    <Polygon points={`${x2 - dir * 2},${y} ${x2 - dir * 9},${y - 5} ${x2 - dir * 9},${y + 5}`} fill={message.reply ? '#8e8e93' : '#007aff'} />
                  </G>
                );
              })}
            </Svg>
            {diagram.actors.map((actor, index) => (
              <View
                key={actor.id}
                style={{
                  position: 'absolute',
                  top: actorY,
                  left: xFor(index) - columnWidth / 2 + 4,
                  width: columnWidth - 8,
                  alignItems: 'center',
                  gap: 3,
                }}
              >
                {actor.symbol ? (
                  <SymbolView
                    name={actor.symbol as any}
                    fallback={
                      <Text selectable style={{ fontSize: 17, color: colors.blue }}>
                        ✦
                      </Text>
                    }
                    size={18}
                    tintColor={colors.blue}
                  />
                ) : null}
                <Text
                  selectable
                  maxFontSizeMultiplier={1.3}
                  style={{
                    color: colors.label,
                    fontSize: 13,
                    fontWeight: '700',
                    textAlign: 'center',
                  }}
                >
                  {actor.label}
                </Text>
              </View>
            ))}
            {diagram.messages.map((message, index) => {
              const from = actorIndex.get(message.from);
              const to = actorIndex.get(message.to);
              if (from === undefined || to === undefined) return null;
              const x = (xFor(from) + xFor(to)) / 2;
              const y = firstMessageY + index * rowHeight - 23;
              const labelWidth = Math.min(150, Math.max(columnWidth, Math.abs(xFor(to) - xFor(from)) - 12));
              return (
                <View
                  key={`message-${index}`}
                  style={{
                    position: 'absolute',
                    top: y,
                    left: x - labelWidth / 2,
                    width: labelWidth,
                    alignItems: 'center',
                  }}
                >
                  <Text
                    selectable
                    numberOfLines={1}
                    maxFontSizeMultiplier={1.3}
                    style={{
                      paddingHorizontal: 4,
                      backgroundColor: colors.secondarySystemBackground,
                      color: colors.secondaryLabel,
                      fontSize: 11,
                    }}
                  >
                    {message.label}
                  </Text>
                </View>
              );
            })}
          </>
        ) : null}
      </View>
      {diagram.caption ? <InlineText text={diagram.caption} style={{ color: colors.secondaryLabel, fontSize: 14, lineHeight: 20 }} /> : null}
    </View>
  );
}
