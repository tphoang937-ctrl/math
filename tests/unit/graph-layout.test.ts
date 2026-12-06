import { describe, expect, it } from 'vitest';
import { layoutGraph, wrap } from '../../src/lib/graph-layout';

describe('graph-layout', () => {
  it('ngắt nhãn theo từ', () => {
    expect(wrap('Giới hạn của hàm số một biến thực', 12)).toEqual(['Giới hạn của', 'hàm số một', 'biến thực']);
  });
  it('xếp bài tiên quyết ở bên trái bài phụ thuộc (LR) và bỏ cạnh tới đỉnh lạ', () => {
    const r = layoutGraph(
      [
        { id: 'a', label: 'A' },
        { id: 'b', label: 'B' },
      ],
      [
        ['a', 'b'],
        ['x', 'b'],
      ],
    );
    const a = r.nodes.find((n) => n.id === 'a')!;
    const b = r.nodes.find((n) => n.id === 'b')!;
    expect(a.x).toBeLessThan(b.x);
    expect(r.edges).toHaveLength(1);
    expect(r.width).toBeGreaterThan(0);
  });
});

describe('graph-layout: khung bao', () => {
  it('mọi điểm của cạnh nằm trong khung SVG (lỗi: cạnh dài vượt ra ngoài)', () => {
    // đồ thị nhiều tầng, có cạnh nhảy qua nhiều tầng như đồ thị môn
    const ids = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
    const edges: [string, string][] = [
      ['a', 'b'], ['b', 'c'], ['c', 'd'], ['d', 'e'], ['e', 'f'], ['f', 'g'], ['g', 'h'],
      ['a', 'h'], ['a', 'g'], ['b', 'h'], ['a', 'e'], ['c', 'h'], ['a', 'f'], ['b', 'g'],
    ];
    const r = layoutGraph(ids.map((id) => ({ id, label: `Bài ${id} có tên khá dài` })), edges);
    for (const e of r.edges)
      for (const p of e.points) {
        expect(p.x).toBeGreaterThanOrEqual(0);
        expect(p.y).toBeGreaterThanOrEqual(0);
        expect(p.x).toBeLessThanOrEqual(r.width);
        expect(p.y).toBeLessThanOrEqual(r.height);
      }
    for (const n of r.nodes) {
      expect(n.x - n.w / 2).toBeGreaterThanOrEqual(0);
      expect(n.y + n.h / 2).toBeLessThanOrEqual(r.height);
    }
  });
});
