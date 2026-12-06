import { describe, expect, it } from 'vitest';
import { saiPhanTien, saiPhanTrungTam, saiSoTuongDoi, HAM_MAU } from '../../../src/components/tuong-tac/toan-cho-ml/lib/gradient-so';
import { tinhXuoi, tinhNguoc, cacBuoc, DO_THI_MAU, type DoThi } from '../../../src/components/tuong-tac/toan-cho-ml/lib/do-thi-tinh-toan';

describe('gradient bằng sai phân', () => {
  const f = (x: number[]) => x[0] ** 3 + 2 * x[0] * x[1];
  const g = (x: number[]) => [3 * x[0] ** 2 + 2 * x[1], 2 * x[0]];
  it('sai phân tiến sai số cỡ h, trung tâm cỡ h²', () => {
    const x = [1, 2];
    const e1 = saiSoTuongDoi(saiPhanTien(f, x, 1e-2), g(x));
    const e2 = saiSoTuongDoi(saiPhanTien(f, x, 1e-3), g(x));
    expect(e1 / e2).toBeGreaterThan(8); // giảm khoảng 10 lần
    const c1 = saiSoTuongDoi(saiPhanTrungTam(f, x, 1e-2), g(x));
    const c2 = saiSoTuongDoi(saiPhanTrungTam(f, x, 1e-3), g(x));
    expect(c1 / c2).toBeGreaterThan(80); // giảm khoảng 100 lần
  });
  it('h quá nhỏ: sai số làm tròn lấn át', () => {
    const x = [1, 2];
    expect(saiSoTuongDoi(saiPhanTien(f, x, 1e-14), g(x))).toBeGreaterThan(saiSoTuongDoi(saiPhanTien(f, x, 1e-7), g(x)));
  });
  it('sai số tương đối của hai vectơ bằng nhau là 0, không chia cho 0', () => {
    expect(saiSoTuongDoi([0, 0], [0, 0])).toBe(0);
    expect(saiSoTuongDoi([1, 0], [1, 0])).toBe(0);
  });
  it('mọi hàm mẫu: gradient giải tích khớp sai phân trung tâm', () => {
    for (const [id, h] of Object.entries(HAM_MAU)) {
      for (const x of [
        [0.3, -0.7],
        [1.2, 0.5],
        [-1, 2],
      ]) {
        expect(saiSoTuongDoi(saiPhanTrungTam(h.f, x, 1e-5), h.grad(x)), id).toBeLessThan(1e-7);
      }
    }
  });
  it('gradient của xᵀAx là (A + Aᵀ)x, không phải 2Ax khi A không đối xứng', () => {
    const h = HAM_MAU['bac-hai'];
    // A = [[2, 1], [0, 1]], x = (1, 1): (A + Aᵀ)x = (5, 3)
    expect(h.grad([1, 1])).toEqual([5, 3]);
  });
});

const sp = (G: DoThi, gt: Record<string, number>, id: string, h = 1e-6) => {
  const ra = G.nut[G.nut.length - 1].id;
  const a = tinhXuoi(G, { ...gt, [id]: gt[id] + h })[ra];
  const b = tinhXuoi(G, { ...gt, [id]: gt[id] - h })[ra];
  return (a - b) / (2 * h);
};

describe('đồ thị tính toán và lan truyền ngược', () => {
  it('(x + y)z tại (−2; 5; −4)', () => {
    const G = DO_THI_MAU['co-ban'];
    const gt = { x: -2, y: 5, z: -4 };
    const v = tinhXuoi(G, gt);
    expect(v.q).toBe(3);
    expect(v.f).toBe(-12);
    const d = tinhNguoc(G, v);
    expect(d.f).toBe(1);
    expect(d.q).toBe(-4);
    expect(d.x).toBe(-4);
    expect(d.y).toBe(-4);
    expect(d.z).toBe(3);
  });
  it('nút rẽ nhánh: đạo hàm cộng dồn qua mọi đường (f = xy(x + y))', () => {
    const G = DO_THI_MAU['re-nhanh'];
    const v = tinhXuoi(G, { x: 2, y: 3 });
    expect(v.f).toBe(30);
    const d = tinhNguoc(G, v);
    expect(d.x).toBe(21);
    expect(d.y).toBe(16);
  });
  it('mọi đồ thị mẫu: lan truyền ngược khớp sai phân', () => {
    for (const [id, G] of Object.entries(DO_THI_MAU)) {
      const gt = Object.fromEntries(G.nut.filter((n) => n.op === 'vao').map((n) => [n.id, n.mac_dinh ?? 0.5]));
      const d = tinhNguoc(G, tinhXuoi(G, gt));
      for (const k of Object.keys(gt)) expect(d[k], `${id}.${k}`).toBeCloseTo(sp(G, gt, k), 6);
    }
  });
  it('nơ-ron sigmoid với mất mát bình phương', () => {
    const G = DO_THI_MAU['no-ron'];
    const v = tinhXuoi(G, { w: 2, x: 1, b: -1, y: 1 });
    const a = 1 / (1 + Math.exp(-1));
    expect(v.a).toBeCloseTo(a);
    expect(v.L).toBeCloseTo((a - 1) ** 2);
    const d = tinhNguoc(G, v);
    expect(d.w).toBeCloseTo(2 * (a - 1) * a * (1 - a) * 1);
    expect(d.x).toBeCloseTo(2 * (a - 1) * a * (1 - a) * 2);
  });
  it('các bước: xuôi theo thứ tự tô-pô rồi ngược theo thứ tự đảo', () => {
    const G = DO_THI_MAU['co-ban'];
    const b = cacBuoc(G);
    expect(b.map((s) => `${s.loai}:${s.id}`)).toEqual(['xuoi:q', 'xuoi:f', 'nguoc:f', 'nguoc:q', 'nguoc:z', 'nguoc:y', 'nguoc:x']);
  });
});
