import { describe, expect, it } from 'vitest';
import { taoDoThi } from '../../../src/components/tuong-tac/cau-truc-roi-rac/lib/do-thi';
import { viTriVong, hinhCanh, catNhau, demGiaoCat, ganLuoi } from '../../../src/components/tuong-tac/cau-truc-roi-rac/lib/ve-do-thi';

describe('bố trí đỉnh', () => {
  it('xếp n đỉnh đều trên đường tròn, đỉnh đầu ở trên cùng', () => {
    const p = viTriVong(4, 200, 200, 80);
    expect(p[0]![0]).toBeCloseTo(100);
    expect(p[0]![1]).toBeCloseTo(20);
    expect(p[1]![0]).toBeCloseTo(180);
    expect(p[2]![1]).toBeCloseTo(180);
  });
  it('một đỉnh thì đặt ở tâm', () => {
    expect(viTriVong(1, 200, 100, 40)).toEqual([[100, 50]]);
  });
  it('gắn toạ độ vào lưới và giữ trong khung', () => {
    expect(ganLuoi([23, 198], 10, [0, 0, 180, 180])).toEqual([20, 180]);
  });
});

describe('hình của cạnh', () => {
  const pos: [number, number][] = [[0, 0], [100, 0], [50, 80]];
  it('cạnh đơn là đoạn thẳng, nhãn trọng số ở giữa lệch ra ngoài', () => {
    const g = taoDoThi(['a', 'b'], [['a', 'b', 5]]);
    const [h] = hinhCanh(g, pos);
    expect(h!.d).toMatch(/^M\s*\d/);
    expect(h!.d).not.toMatch(/Q|A/);
    expect(h!.nhan[0]).toBeCloseTo(50);
  });
  it('hai cạnh song song cong về hai phía khác nhau', () => {
    const g = taoDoThi(['a', 'b'], [['a', 'b', 1], ['a', 'b', 3]]);
    const [h1, h2] = hinhCanh(g, pos);
    expect(h1!.d).toMatch(/Q/);
    expect(h2!.d).toMatch(/Q/);
    expect(Math.sign(h1!.nhan[1] - 0)).toBe(-Math.sign(h2!.nhan[1] - 0));
  });
  it('cung a→b và b→a của đồ thị có hướng không chồng lên nhau', () => {
    const g = taoDoThi(['a', 'b'], [['a', 'b'], ['b', 'a']], true);
    const [h1, h2] = hinhCanh(g, pos);
    expect(h1!.d).not.toBe(h2!.d);
    expect(Math.abs(h1!.nhan[1] - h2!.nhan[1])).toBeGreaterThan(5);
  });
  it('khuyên vẽ bằng cung tròn', () => {
    const g = taoDoThi(['a'], [['a', 'a']]);
    expect(hinhCanh(g, [[50, 50]])[0]!.d).toMatch(/A/);
  });
  it('đầu mũi tên dừng ở mép đỉnh (bán kính r), không đâm vào tâm', () => {
    const g = taoDoThi(['a', 'b'], [['a', 'b']], true);
    const [h] = hinhCanh(g, pos, 14);
    const so = h!.d.match(/-?\d+(\.\d+)?/g)!.map(Number);
    expect(so[so.length - 2]).toBeCloseTo(86);
  });
});

describe('giao cắt (cho đồ thị phẳng)', () => {
  it('hai đường chéo của hình vuông cắt nhau; hai cạnh chung đầu mút thì không tính', () => {
    expect(catNhau([0, 0], [10, 10], [0, 10], [10, 0])).toBe(true);
    expect(catNhau([0, 0], [10, 10], [10, 10], [20, 0])).toBe(false);
    expect(catNhau([0, 0], [10, 0], [0, 5], [10, 5])).toBe(false);
  });
  it('K4 vẽ dạng hình vuông có 1 giao cắt, vẽ một đỉnh ở giữa thì 0', () => {
    const k4 = taoDoThi(['a', 'b', 'c', 'd'], [['a', 'b'], ['a', 'c'], ['a', 'd'], ['b', 'c'], ['b', 'd'], ['c', 'd']]);
    expect(demGiaoCat(k4, [[0, 0], [10, 0], [10, 10], [0, 10]]).so).toBe(1);
    expect(demGiaoCat(k4, [[0, 0], [10, 0], [5, 10], [5, 4]]).so).toBe(0);
  });
});
