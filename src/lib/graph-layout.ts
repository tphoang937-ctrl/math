/**
 * Bố trí đồ thị phụ thuộc (DAG) bằng dagre, chạy lúc build: không tốn JavaScript phía trình duyệt.
 */
import dagre from '@dagrejs/dagre';

export interface GNode {
  id: string;
  label: string;
  sub?: string;
  href?: string;
  classes?: string;
}
export interface Laid {
  nodes: (GNode & { x: number; y: number; w: number; h: number; lines: string[] })[];
  edges: { from: string; to: string; points: { x: number; y: number }[] }[];
  width: number;
  height: number;
}

/** Ngắt nhãn thành nhiều dòng tối đa `max` ký tự. */
export function wrap(label: string, max = 22): string[] {
  const words = label.split(/\s+/);
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    if ((cur + ' ' + w).trim().length > max && cur) {
      lines.push(cur);
      cur = w;
    } else cur = (cur + ' ' + w).trim();
  }
  if (cur) lines.push(cur);
  return lines.slice(0, 4);
}

export function layoutGraph(nodes: GNode[], edges: [string, string][], dir: 'LR' | 'TB' = 'LR'): Laid {
  const g = new dagre.graphlib.Graph();
  g.setGraph({ rankdir: dir, nodesep: 14, ranksep: 46, marginx: 12, marginy: 12 });
  g.setDefaultEdgeLabel(() => ({}));
  const ids = new Set(nodes.map((n) => n.id));
  const prepared = nodes.map((n) => {
    const lines = wrap(n.label);
    const w = Math.max(...lines.map((l) => l.length)) * 7 + 22;
    const h = lines.length * 15 + (n.sub ? 26 : 14);
    g.setNode(n.id, { width: w, height: h });
    return { ...n, lines, w, h };
  });
  for (const [a, b] of edges) if (ids.has(a) && ids.has(b)) g.setEdge(a, b);
  dagre.layout(g);
  const info = g.graph();
  return {
    nodes: prepared.map((n) => {
      const p = g.node(n.id);
      return { ...n, x: p.x, y: p.y };
    }),
    edges: g.edges().map((e) => ({ from: e.v, to: e.w, points: g.edge(e).points ?? [] })),
    width: Math.ceil(info.width ?? 0),
    height: Math.ceil(info.height ?? 0),
  };
}
