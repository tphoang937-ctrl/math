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
  // dagre không tính điểm của cạnh vào kích thước đồ thị: tự lấy khung bao rồi dời về gốc.
  const laidNodes = prepared.map((n) => {
    const p = g.node(n.id);
    return { ...n, x: p.x, y: p.y };
  });
  const laidEdges = g.edges().map((e) => ({ from: e.v, to: e.w, points: (g.edge(e).points ?? []).map((p: { x: number; y: number }) => ({ x: p.x, y: p.y })) }));
  const M = 12;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const n of laidNodes) {
    x0 = Math.min(x0, n.x - n.w / 2); x1 = Math.max(x1, n.x + n.w / 2);
    y0 = Math.min(y0, n.y - n.h / 2); y1 = Math.max(y1, n.y + n.h / 2);
  }
  for (const e of laidEdges) for (const p of e.points) {
    x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y);
  }
  if (!Number.isFinite(x0)) return { nodes: [], edges: [], width: 0, height: 0 };
  const dx = M - x0;
  const dy = M - y0;
  return {
    nodes: laidNodes.map((n) => ({ ...n, x: n.x + dx, y: n.y + dy })),
    edges: laidEdges.map((e) => ({ ...e, points: e.points.map((p: { x: number; y: number }) => ({ x: p.x + dx, y: p.y + dy })) })),
    width: Math.ceil(x1 - x0 + 2 * M),
    height: Math.ceil(y1 - y0 + 2 * M),
  };
}
