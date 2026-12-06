import { describe, it, expect } from 'vitest';
import {
  tuQuyTac,
  kiemTra,
  compileQuanHe,
  lopTuongDuong,
  QUY_TAC,
  phuTrum,
  tang,
  dacBiet,
  uoc,
  posetUoc,
  posetTapCon,
} from '../../../src/components/tuong-tac/co-so-toan/lib/quan-he';

const X3 = [1, 2, 3];
const ma = (X: number[], cap: [number, number][]) => X.map((a) => X.map((b) => cap.some(([p, q]) => p === a && q === b)));

describe('bốn tính chất của quan hệ hai ngôi trên tập hữu hạn', () => {
  it('≤ là phản xạ, phản xứng, bắc cầu, không đối xứng (chỉ ra cặp vi phạm)', () => {
    const k = kiemTra(tuQuyTac(X3, (a, b) => a <= b));
    expect(k.phanXa.ok).toBe(true);
    expect(k.doiXung).toEqual({ ok: false, vd: [0, 1] });
    expect(k.phanXung.ok).toBe(true);
    expect(k.bacCau.ok).toBe(true);
  });
  it('< không phản xạ: phần tử đầu tiên vi phạm', () => {
    expect(kiemTra(tuQuyTac(X3, (a, b) => a < b)).phanXa).toEqual({ ok: false, vd: [0] });
  });
  it('quan hệ {(1, 2), (2, 1)}: đối xứng, không phản xứng, không bắc cầu', () => {
    const k = kiemTra(ma(X3, [[1, 2], [2, 1]]));
    expect(k.doiXung.ok).toBe(true);
    expect(k.phanXung).toEqual({ ok: false, vd: [0, 1] });
    expect(k.bacCau).toEqual({ ok: false, vd: [0, 1, 0] });
  });
  it('quan hệ rỗng: không phản xạ nhưng đối xứng, phản xứng, bắc cầu', () => {
    const k = kiemTra(ma(X3, []));
    expect([k.phanXa.ok, k.doiXung.ok, k.phanXung.ok, k.bacCau.ok]).toEqual([false, true, true, true]);
  });
});

describe('quy tắc tự nhập và quy tắc có sẵn', () => {
  it('biểu thức theo a, b, có mod', () => {
    const r = compileQuanHe('mod(a - b, 3) == 0');
    expect(r(1, 4)).toBe(true);
    expect(r(-2, 1)).toBe(true);
    expect(r(1, 2)).toBe(false);
    expect(() => compileQuanHe('a +')).toThrow();
  });
  it('các quy tắc có sẵn có id duy nhất', () => {
    expect(new Set(QUY_TAC.map((q) => q.id)).size).toBe(QUY_TAC.length);
  });
});

describe('lớp tương đương', () => {
  it('a² = b² trên {−3, …, 3}', () => {
    const X = [-3, -2, -1, 0, 1, 2, 3];
    expect(lopTuongDuong(X, (a, b) => a * a === b * b)).toEqual([[-3, 3], [-2, 2], [-1, 1], [0]]);
  });
  it('đồng dư mod 3 trên {0, …, 8}, kể cả số âm', () => {
    expect(lopTuongDuong([0, 1, 2, 3, 4, 5, 6, 7, 8], (a, b) => (a - b) % 3 === 0)).toEqual([[0, 3, 6], [1, 4, 7], [2, 5, 8]]);
    expect(lopTuongDuong([-2, -1, 0, 1, 2], (a, b) => (((a - b) % 2) + 2) % 2 === 0)).toEqual([[-2, 0, 2], [-1, 1]]);
  });
});

describe('biểu đồ Hasse và phần tử đặc biệt', () => {
  it('ước của 12 với quan hệ chia hết', () => {
    expect(uoc(12)).toEqual([1, 2, 3, 4, 6, 12]);
    const P = posetUoc(12);
    expect(P.nhan).toEqual(['1', '2', '3', '4', '6', '12']);
    const canh = phuTrum(P).map(([i, j]) => `${P.nhan[i]}-${P.nhan[j]}`).sort();
    expect(canh).toEqual(['1-2', '1-3', '2-4', '2-6', '3-6', '4-12', '6-12'].sort());
    expect(tang(P)).toEqual([0, 1, 1, 2, 2, 3]);
  });
  it('tập con {2, 3}: không có lớn nhất, nhỏ nhất; sup 6, inf 1', () => {
    const P = posetUoc(12);
    const id = (s: string) => P.nhan.indexOf(s);
    const d = dacBiet(P, [id('2'), id('3')]);
    const ten = (xs: number[]) => xs.map((i) => P.nhan[i]);
    expect(d.lonNhat).toBeUndefined();
    expect(d.nhoNhat).toBeUndefined();
    expect(ten(d.toiDai)).toEqual(['2', '3']);
    expect(ten(d.toiTieu)).toEqual(['2', '3']);
    expect(ten(d.chanTren)).toEqual(['6', '12']);
    expect(ten(d.chanDuoi)).toEqual(['1']);
    expect(P.nhan[d.sup!]).toBe('6');
    expect(P.nhan[d.inf!]).toBe('1');
  });
  it('tập con {2, 4, 6}: nhỏ nhất 2, tối đại 4 và 6, sup 12', () => {
    const P = posetUoc(12);
    const id = (s: string) => P.nhan.indexOf(s);
    const d = dacBiet(P, [id('2'), id('4'), id('6')]);
    expect(P.nhan[d.nhoNhat!]).toBe('2');
    expect(d.lonNhat).toBeUndefined();
    expect(d.toiDai.map((i) => P.nhan[i])).toEqual(['4', '6']);
    expect(P.nhan[d.sup!]).toBe('12');
    expect(P.nhan[d.inf!]).toBe('2');
  });
  it('không có sup khi tập chặn trên không có phần tử nhỏ nhất', () => {
    // X = {1, 2, 3, 6, 10, 15}... chọn {2, 3} trong {1, 2, 3, 12, 18}: chặn trên 12, 18 không so sánh được
    const P = { nhan: ['1', '2', '3', '12', '18'], le: (i: number, j: number) => [1, 2, 3, 12, 18][j]! % [1, 2, 3, 12, 18][i]! === 0 };
    const d = dacBiet(P, [1, 2]);
    expect(d.chanTren.map((i) => P.nhan[i])).toEqual(['12', '18']);
    expect(d.sup).toBeUndefined();
  });
  it('tập các tập con với quan hệ bao hàm', () => {
    const P = posetTapCon(['1', '2', '3']);
    expect(P.nhan).toHaveLength(8);
    expect(P.nhan[0]).toBe('∅');
    expect(phuTrum(P)).toHaveLength(12);
    expect(Math.max(...tang(P))).toBe(3);
  });
});
