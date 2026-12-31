import ELK from "elkjs/lib/elk.bundled.js";

/**
 * Optional ELK pass for future routing experiments. The family-aware engine
 * keeps its recursive positions as the source of truth because ELK's generic
 * hierarchy cannot represent every union-node invariant on its own.
 */
export async function routeWithElk(graph: { id: string; children: { id: string; width?: number; height?: number }[]; edges: { id: string; sources: string[]; targets: string[] }[] }) {
  const elk = new ELK();
  return elk.layout({ id: graph.id, layoutOptions: { "elk.algorithm": "layered", "elk.direction": "DOWN", "elk.edgeRouting": "ORTHOGONAL" }, children: graph.children, edges: graph.edges });
}

