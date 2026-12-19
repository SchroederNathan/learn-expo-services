import { SymbolView } from 'expo-symbols';
import { useMemo, useState } from 'react';
import { Text, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import Svg, { Path, Polygon } from 'react-native-svg';

import { flowLayers } from '@/content/flow-layout';
import type { FlowDiagram, FlowNode } from '@/content/schema';
import { colors, toneColors } from '@/theme/colors';
import { InlineText } from './inline-text';
import { cardStyle, toneBackgrounds } from './shared';

const NODE_GAP = 10;
const MAX_NODE_WIDTH = 220;
const EDGE_COLOR = '#8e8e93';
const LABEL_SCALE = 1.5;
const NODE_SCALE = 2;

type RowFrame = { y: number; height: number };

/**
 * Lays each layer out as a flex row so node heights follow their text, then
 * draws edges over the measured rows. `highlightNodeIds` marks the parts a
 * buildup frame just added.
 */
export function FlowBlock({ diagram, highlightNodeIds, bare }: { diagram: FlowDiagram; highlightNodeIds?: ReadonlySet<string>; bare?: boolean }) {
  const [width, setWidth] = useState(0);
  const [rows, setRows] = useState<Record<number, RowFrame>>({});

  const layout = useMemo(() => {
    const layers = flowLayers(diagram) ?? new Map<string, number>();
    const byLayer: FlowNode[][] = [];
    for (const node of diagram.nodes) {
      const layer = layers.get(node.id) ?? 0;
      (byLayer[layer] ??= []).push(node);
    }
    return { layers, byLayer: byLayer.filter(Boolean) };
  }, [diagram]);

  const widest = Math.max(1, ...layout.byLayer.map((row) => row.length));
  const nodeWidth = Math.min(MAX_NODE_WIDTH, (width - (widest - 1) * NODE_GAP) / widest);
  // Edge labels grow with Dynamic Type up to LABEL_SCALE, so the gap between rows grows with them.
  const labelScale = Math.min(useWindowDimensions().fontScale, LABEL_SCALE);
  const rowGap = diagram.edges.some((edge) => edge.label) ? Math.round(20 + 28 * labelScale) : 28;

  const centerX = (id: string) => {
    const row = layout.byLayer[layout.layers.get(id) ?? 0] ?? [];
    const index = row.findIndex((node) => node.id === id);
    return width / 2 + (index - (row.length - 1) / 2) * (nodeWidth + NODE_GAP);
  };
  const measured = layout.byLayer.every((_, index) => rows[index]);
  const height = measured ? Math.max(...Object.values(rows).map((row) => row.y + row.height)) : 0;

  return (
    <View style={bare ? { gap: 10 } : [cardStyle, { padding: 14, gap: 10 }]}>
      {diagram.title ? <Text selectable style={{ color: colors.label, fontSize: 17, fontWeight: '700' }}>{diagram.title}</Text> : null}
      <View onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
        {width > 0 ? (
          <View style={{ gap: rowGap }}>
            {measured ? (
              <Svg width={width} height={height} style={{ position: 'absolute', left: 0, top: 0 }}>
                {diagram.edges.map((edge, index) => {
                  const from = rows[layout.layers.get(edge.from) ?? 0];
                  const to = rows[layout.layers.get(edge.to) ?? 0];
                  if (!from || !to) return null;
                  const x1 = centerX(edge.from);
                  const x2 = centerX(edge.to);
                  const y1 = from.y + from.height;
                  const y2 = to.y - 2;
                  const bend = y2 - rowGap / 2;
                  return (
                    <Path key={`${edge.from}-${edge.to}-${index}`} d={`M ${x1} ${y1} V ${bend} H ${x2} V ${y2 - 6}`} stroke={EDGE_COLOR} strokeWidth={1.5} fill="none" />
                  );
                })}
                {diagram.edges.map((edge, index) => {
                  const to = rows[layout.layers.get(edge.to) ?? 0];
                  if (!to) return null;
                  const x = centerX(edge.to);
                  const y = to.y - 2;
                  return <Polygon key={`arrow-${index}`} points={`${x - 5},${y - 8} ${x + 5},${y - 8} ${x},${y}`} fill={EDGE_COLOR} />;
                })}
              </Svg>
            ) : null}
            {layout.byLayer.map((row, layer) => (
              <View
                key={layer}
                onLayout={(event) => {
                  const { y, height: rowHeight } = event.nativeEvent.layout;
                  setRows((current) => (current[layer]?.y === y && current[layer]?.height === rowHeight ? current : { ...current, [layer]: { y, height: rowHeight } }));
                }}
                style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'stretch', gap: NODE_GAP }}
              >
                {row.map((node) => (
                  <FlowNodeView key={node.id} node={node} width={nodeWidth} highlighted={highlightNodeIds?.has(node.id) ?? false} />
                ))}
              </View>
            ))}
            {measured
              ? diagram.edges.map((edge, index) => {
                  const to = rows[layout.layers.get(edge.to) ?? 0];
                  if (!edge.label || !to) return null;
                  // Edges that merge into one node share the last segment, so show a shared label once.
                  const first = diagram.edges.findIndex((other) => other.to === edge.to && other.label === edge.label);
                  if (first !== index) return null;
                  const x = centerX(edge.to);
                  // Sit beside the last vertical segment, below the bend, so no horizontal line crosses the text.
                  return (
                    <Text
                      key={`label-${index}`}
                      numberOfLines={1}
                      maxFontSizeMultiplier={LABEL_SCALE}
                      style={{ position: 'absolute', top: to.y - rowGap / 2 + 1, left: x + 6, maxWidth: Math.max(80, width - x - 6), paddingHorizontal: 3, backgroundColor: colors.secondarySystemBackground, color: colors.secondaryLabel, fontSize: 11 }}
                    >
                      {edge.label}
                    </Text>
                  );
                })
              : null}
          </View>
        ) : null}
      </View>
      {diagram.caption ? <InlineText text={diagram.caption} style={{ color: colors.secondaryLabel, fontSize: 14, lineHeight: 20 }} /> : null}
    </View>
  );
}

function FlowNodeView({ node, width, highlighted }: { node: FlowNode; width: number; highlighted: boolean }) {
  const tone = node.tone ?? 'neutral';
  return (
    <Animated.View
      entering={highlighted ? FadeIn.duration(320) : undefined}
      style={{ width, borderRadius: 14, borderCurve: 'continuous', backgroundColor: colors.systemBackground }}
    >
      <View
        style={{
          flex: 1,
          backgroundColor: toneBackgrounds[tone],
          borderWidth: highlighted ? 2.5 : 1.5,
          borderColor: highlighted ? colors.blue : toneColors[tone],
          borderRadius: 14,
          borderCurve: 'continuous',
          padding: 10,
          gap: 4,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {node.symbol ? <SymbolView name={node.symbol as never} size={20} tintColor={toneColors[tone]} /> : null}
        <Text maxFontSizeMultiplier={NODE_SCALE} style={{ color: colors.label, textAlign: 'center', fontSize: 14, fontWeight: '600' }}>{node.label}</Text>
        {node.detail ? <InlineText text={node.detail} maxFontSizeMultiplier={NODE_SCALE} style={{ color: colors.secondaryLabel, textAlign: 'center', fontSize: 12, lineHeight: 16 }} /> : null}
      </View>
    </Animated.View>
  );
}
