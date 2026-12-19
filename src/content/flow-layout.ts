import type { FlowDiagram } from './schema.ts';

/** Layer of each node by longest path from a root. `undefined` when the edges form a cycle. */
export function flowLayers(diagram: FlowDiagram): Map<string, number> | undefined {
  const layers = new Map<string, number>();
  const visiting = new Set<string>();
  const incoming = new Map<string, string[]>();
  for (const edge of diagram.edges) incoming.set(edge.to, [...(incoming.get(edge.to) ?? []), edge.from]);

  const visit = (id: string): number | undefined => {
    const known = layers.get(id);
    if (known !== undefined) return known;
    if (visiting.has(id)) return undefined;
    visiting.add(id);
    let layer = 0;
    for (const parent of incoming.get(id) ?? []) {
      const parentLayer = visit(parent);
      if (parentLayer === undefined) return undefined;
      layer = Math.max(layer, parentLayer + 1);
    }
    visiting.delete(id);
    layers.set(id, layer);
    return layer;
  };

  for (const node of diagram.nodes) if (visit(node.id) === undefined) return undefined;
  return layers;
}
