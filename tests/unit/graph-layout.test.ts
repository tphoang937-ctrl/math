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
