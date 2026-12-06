import { describe, expect, it } from 'vitest';
import { taoDoThi, doThiDayDu, doThiHaiPhiaDayDu, doThiVong, doThiLapPhuong } from '../../../src/components/tuong-tac/cau-truc-roi-rac/lib/do-thi';
import {
  dijkstra,
  duongDi,
  floyd,
  kruskal,
  prim,
  laCay,
  soCayKhung,
  maPrufer,
  tuMaPrufer,
  toMauThamLam,
  welshPowell,
  sacSo,
  laHaiPhia,
  xungDotMau,
  coTamGiac,
  batDangThucPhang,
} from '../../../src/components/tuong-tac/cau-truc-roi-rac/lib/do-thi-trong-so';

const ten = (g: { nhan: string[] }, ds: number[] | null) => (ds ?? []).map((i) => g.nhan[i]).join('');

// Đồ thị có hướng có trọng số trong một câu Thực chiến về Dijkstra.
const G_DIJ = taoDoThi(['A', 'B', 'C', 'D', 'E', 'F'], [
  ['A', 'B', 4], ['A', 'C', 2], ['B', 'D', 5], ['C', 'B', 1], ['C', 'D', 8], ['C', 'E', 10], ['D', 'E', 2], ['D', 'F', 6], ['E', 'F', 3],
], true);
// Đa đồ thị vô hướng có trọng số trong một câu Thực chiến (A–B: 1 và 3; B–D: 4 và 2).
const G_DA = taoDoThi(['A', 'B', 'C', 'D'], [
  ['A', 'B', 1], ['A', 'B', 3], ['A', 'C', 6], ['B', 'C', 5], ['B', 'D', 4], ['B', 'D', 2], ['C', 'D', 7],
]);

describe('Dijkstra', () => {
  it('khoảng cách và đường đi ngắn nhất từ A (đồ thị có hướng)', () => {
    const r = dijkstra(G_DIJ, 0);
    expect(r.d).toEqual([0, 3, 2, 8, 10, 13]);
    expect(ten(G_DIJ, duongDi(r.truoc, 0, 5))).toBe('ACBDEF');
    expect(ten(G_DIJ, duongDi(r.truoc, 0, 1))).toBe('ACB');
    expect(ten(G_DIJ, duongDi(r.truoc, 0, 0))).toBe('A');
  });
  it('các bước cố định đỉnh theo thứ tự khoảng cách tăng dần, ghi nhãn sau mỗi bước', () => {
    const b = dijkstra(G_DIJ, 0).buoc;
    expect(b.map((x) => G_DIJ.nhan[x.chon]).join('')).toBe('ACBDEF');
    // sau khi cố định A: B = 4, C = 2
    expect(b[0]!.d.slice(0, 3)).toEqual([0, 4, 2]);
    expect(b[0]!.capNhat).toEqual([1, 2]);
    // cố định C: B giảm từ 4 xuống 3, D = 10, E = 12
    expect(b[1]!.d).toEqual([0, 3, 2, 10, 12, Infinity]);
    expect(b[1]!.capNhat).toEqual([1, 3, 4]);
  });
  it('đa đồ thị vô hướng: dùng cạnh song song nhẹ hơn; A → D dài 3', () => {
    const r = dijkstra(G_DA, 0);
    expect(r.d).toEqual([0, 1, 6, 3]);
    expect(ten(G_DA, duongDi(r.truoc, 0, 3))).toBe('ABD');
  });
  it('đỉnh không tới được có khoảng cách ∞ và không có đường đi', () => {
    const g = taoDoThi(['a', 'b', 'c'], [['a', 'b', 2]]);
    const r = dijkstra(g, 0);
    expect(r.d[2]).toBe(Infinity);
    expect(duongDi(r.truoc, 0, 2)).toBeNull();
  });
  it('từ chối trọng số âm', () => {
    const g = taoDoThi(['a', 'b'], [['a', 'b', -1]], true);
    expect(() => dijkstra(g, 0)).toThrow(/âm/);
  });
});

describe('Floyd', () => {
  it('ma trận khoảng cách mọi cặp đỉnh khớp với Dijkstra từ từng đỉnh', () => {
    const D = floyd(G_DIJ).D;
    for (let s = 0; s < 6; s++) expect(D[s]).toEqual(dijkstra(G_DIJ, s).d);
  });
  it('cho phép cung âm nếu không có chu trình âm; phát hiện chu trình âm', () => {
    const g = taoDoThi(['a', 'b', 'c'], [['a', 'b', 4], ['a', 'c', 1], ['c', 'b', -2]], true);
    expect(floyd(g).D[0]).toEqual([0, -1, 1]);
    expect(floyd(g).chuTrinhAm).toBe(false);
    const h = taoDoThi(['a', 'b'], [['a', 'b', 1], ['b', 'a', -2]], true);
    expect(floyd(h).chuTrinhAm).toBe(true);
  });
});

describe('cây và cây khung nhỏ nhất', () => {
  // ví dụ chuẩn: 6 đỉnh, 9 cạnh
  const G = taoDoThi(['a', 'b', 'c', 'd', 'e', 'f'], [
    ['a', 'b', 4], ['a', 'c', 2], ['b', 'c', 5], ['b', 'd', 10], ['c', 'e', 3], ['e', 'd', 4], ['d', 'f', 11], ['e', 'f', 9], ['c', 'd', 8],
  ]);
  it('nhận ra cây: liên thông và n − 1 cạnh, không chu trình', () => {
    expect(laCay(taoDoThi(['a', 'b', 'c'], [['a', 'b'], ['b', 'c']]))).toBe(true);
    expect(laCay(taoDoThi(['a', 'b', 'c'], [['a', 'b'], ['b', 'c'], ['c', 'a']]))).toBe(false);
    expect(laCay(taoDoThi(['a', 'b', 'c', 'd'], [['a', 'b'], ['b', 'a'], ['c', 'd']]))).toBe(false);
  });
  it('Kruskal: chọn cạnh nhẹ nhất không tạo chu trình; tổng 22', () => {
    const r = kruskal(G);
    expect(r.tong).toBe(22);
    expect(r.canh.length).toBe(5);
    expect(r.lienThong).toBe(true);
    // cạnh b–c (5) bị loại vì tạo chu trình a–b–c
    const bc = r.buoc.find((x) => x.canh === 2)!;
    expect(bc.nhan).toBe(false);
    expect(r.buoc.map((x) => G.canh[x.canh]!.w)).toEqual([2, 3, 4, 4, 5, 8, 9]);
  });
  it('Prim từ a cho cùng tổng trọng số, thêm đỉnh theo thứ tự a, c, e, b, d, f', () => {
    const r = prim(G, 0);
    expect(r.tong).toBe(22);
    expect(r.buoc.map((x) => G.nhan[x.them]).join('')).toBe('cebdf');
  });
  it('đồ thị không liên thông: Kruskal cho rừng khung', () => {
    const g = taoDoThi(['a', 'b', 'c', 'd'], [['a', 'b', 1], ['c', 'd', 2]]);
    expect(kruskal(g).lienThong).toBe(false);
    expect(kruskal(g).canh.length).toBe(2);
  });
  it('số cây khung (định lý ma trận cây Kirchhoff)', () => {
    expect(soCayKhung(doThiDayDu(4))).toBe(16);
    expect(soCayKhung(doThiDayDu(5))).toBe(125);
    expect(soCayKhung(doThiVong(5))).toBe(5);
    expect(soCayKhung(doThiHaiPhiaDayDu(2, 3))).toBe(12);
    expect(soCayKhung(doThiLapPhuong(3))).toBe(384);
    // cạnh song song được tính riêng; khuyên không ảnh hưởng
    expect(soCayKhung(taoDoThi(['a', 'b', 'c'], [['a', 'b'], ['a', 'b'], ['b', 'c'], ['c', 'c']]))).toBe(2);
    expect(soCayKhung(taoDoThi(['a', 'b', 'c'], [['a', 'b']]))).toBe(0);
  });
  it('mã Prüfer và phép dựng ngược', () => {
    const cay = taoDoThi(['1', '2', '3', '4', '5', '6'], [['1', '4'], ['2', '4'], ['3', '4'], ['4', '5'], ['5', '6']]);
    expect(maPrufer(cay)).toEqual([4, 4, 4, 5]);
    const canh = tuMaPrufer([4, 4, 4, 5], 6).map(([u, v]) => [Math.min(u, v), Math.max(u, v)].join('-')).sort();
    expect(canh).toEqual(['1-4', '2-4', '3-4', '4-5', '5-6']);
  });
});

describe('tô màu đồ thị', () => {
  const petersen = (() => {
    const c: [string, string][] = [];
    for (let i = 0; i < 5; i++) {
      c.push([String(i), String((i + 1) % 5)], [String(i), String(i + 5)], [String(i + 5), String(((i + 2) % 5) + 5)]);
    }
    return taoDoThi(Array.from({ length: 10 }, (_, i) => String(i)), c);
  })();
  it('sắc số của các đồ thị quen thuộc', () => {
    expect(sacSo(doThiDayDu(4)).k).toBe(4);
    expect(sacSo(doThiVong(5)).k).toBe(3);
    expect(sacSo(doThiVong(6)).k).toBe(2);
    expect(sacSo(doThiHaiPhiaDayDu(3, 3)).k).toBe(2);
    expect(sacSo(petersen).k).toBe(3);
    expect(xungDotMau(petersen, sacSo(petersen).mau)).toEqual([]);
  });
  it('tham lam phụ thuộc thứ tự: đồ thị vương miện có χ = 2 nhưng thứ tự xấu dùng 4 màu', () => {
    // K_{4,4} bỏ một cặp ghép hoàn hảo: a_i kề b_j khi i ≠ j
    const nhan = ['a1', 'b1', 'a2', 'b2', 'a3', 'b3', 'a4', 'b4'];
    const c: [string, string][] = [];
    for (let i = 1; i <= 4; i++) for (let j = 1; j <= 4; j++) if (i !== j) c.push([`a${i}`, `b${j}`]);
    const g = taoDoThi(nhan, c);
    expect(Math.max(...toMauThamLam(g)) + 1).toBe(4);
    expect(Math.max(...toMauThamLam(g, [0, 2, 4, 6, 1, 3, 5, 7])) + 1).toBe(2);
    expect(sacSo(g).k).toBe(2);
  });
  it('Welsh–Powell: xét đỉnh theo bậc giảm dần, kết quả là một cách tô hợp lệ', () => {
    const r = welshPowell(petersen);
    expect(xungDotMau(petersen, r.mau)).toEqual([]);
    const g = taoDoThi(['a', 'b', 'c', 'd', 'e'], [['a', 'b'], ['a', 'c'], ['a', 'd'], ['a', 'e'], ['b', 'c']]);
    expect(welshPowell(g).thuTu[0]).toBe(0);
    expect(Math.max(...welshPowell(g).mau) + 1).toBe(3);
  });
  it('xungDotMau chỉ ra các cạnh có hai đầu cùng màu', () => {
    const g = doThiVong(4);
    expect(xungDotMau(g, [0, 1, 0, 1])).toEqual([]);
    expect(xungDotMau(g, [0, 0, 1, 1])).toEqual([0, 2]);
  });
  it('đồ thị hai phía khi và chỉ khi không có chu trình lẻ', () => {
    const r = laHaiPhia(doThiVong(6));
    expect(r.duoc).toBe(true);
    const s = laHaiPhia(doThiVong(5));
    expect(s.duoc).toBe(false);
    if (!s.duoc) expect(s.chuTrinhLe.length % 2).toBe(1);
    const t = laHaiPhia(petersen);
    expect(t.duoc).toBe(false);
  });
});

describe('đồ thị phẳng', () => {
  it('nhận ra đồ thị có tam giác', () => {
    expect(coTamGiac(doThiDayDu(3))).toBe(true);
    expect(coTamGiac(doThiHaiPhiaDayDu(3, 3))).toBe(false);
  });
  it('bất đẳng thức m ≤ 3n − 6 (m ≤ 2n − 4 nếu không có tam giác) loại K5 và K3,3', () => {
    expect(batDangThucPhang(doThiDayDu(5))).toEqual({ n: 5, m: 10, gioiHan: 9, khongTamGiac: false, viPham: true });
    expect(batDangThucPhang(doThiHaiPhiaDayDu(3, 3))).toEqual({ n: 6, m: 9, gioiHan: 8, khongTamGiac: true, viPham: true });
    expect(batDangThucPhang(doThiDayDu(4)).viPham).toBe(false);
  });
});
