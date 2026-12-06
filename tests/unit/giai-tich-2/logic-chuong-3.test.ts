/**
 * Test cho logic minh hoạ chương 3 (Tối ưu) của Giải tích 2, viết trước mã:
 * hướng giảm gradient, trị riêng ma trận đối xứng 2×2 và ngưỡng tốc độ học,
 * điểm tới hạn của f dọc một đường cong tham số (nhân tử Lagrange), ứng viên GTLN – GTNN trên miền đóng.
 */
import { describe, expect, it } from 'vitest';
import { bienDichHam2 } from '../../../src/components/tuong-tac/giai-tich-2/lib/mat-cong';
import {
  quyDaoGradient,
  trangThaiQuyDao,
  triRiengDoiXung2,
  nguongTocDoHoc,
  diemToiHanDocDuong,
  doLechSongSong,
  nhanTuLagrange,
  ungVienGtln,
  type Mien,
} from '../../../src/components/tuong-tac/giai-tich-2/lib/toi-uu';

describe('hướng giảm gradient', () => {
  // f = ½(x² + 10y²), ∇f = (x, 10y), trị riêng 1 và 10, ngưỡng 2/10 = 0,2
  const grad = ([x, y]: [number, number]): [number, number] => [x, 10 * y];
  const f = (x: number, y: number) => 0.5 * (x * x + 10 * y * y);

  it('một bước: x₁ = x₀ − η∇f(x₀)', () => {
    const q = quyDaoGradient(grad, [1, 1], 0.1, 1);
    expect(q).toHaveLength(2);
    expect(q[1]![0]).toBeCloseTo(0.9, 12);
    expect(q[1]![1]).toBeCloseTo(0, 12);
  });

  it('η = 0,19 < 0,2 thì hội tụ về (0; 0); η = 0,21 > 0,2 thì phân kỳ', () => {
    const a = quyDaoGradient(grad, [1, 1], 0.19, 400);
    expect(trangThaiQuyDao(a, grad)).toBe('hoi-tu');
    const b = quyDaoGradient(grad, [1, 1], 0.21, 400);
    expect(trangThaiQuyDao(b, grad)).toBe('phan-ky');
  });

  it('dừng sớm khi phân kỳ (chuẩn vượt ngưỡng) và khi gradient đã ≈ 0', () => {
    const b = quyDaoGradient(grad, [1, 1], 0.5, 10000);
    expect(b.length).toBeLessThan(10000);
    const a = quyDaoGradient(grad, [1, 1], 0.1, 10000);
    expect(a.length).toBeLessThan(10000);
    const cuoi = a[a.length - 1]!;
    expect(f(cuoi[0], cuoi[1])).toBeLessThan(1e-10);
  });

  it('ít bước thì báo chưa xong', () => {
    const a = quyDaoGradient(grad, [1, 1], 0.01, 5);
    expect(trangThaiQuyDao(a, grad)).toBe('chua-xong');
  });

  it('trị riêng của [[a, b], [b, c]] và ngưỡng 2/λ_max', () => {
    expect(triRiengDoiXung2(1, 0, 10)).toEqual([1, 10]);
    const [l1, l2] = triRiengDoiXung2(2, 1, 2);
    expect(l1).toBeCloseTo(1, 12);
    expect(l2).toBeCloseTo(3, 12);
    expect(nguongTocDoHoc(1, 0, 10)).toBeCloseTo(0.2, 12);
    expect(nguongTocDoHoc(2, 1, 2)).toBeCloseTo(2 / 3, 12);
  });
});

describe('cực trị dọc đường ràng buộc', () => {
  const tron = (t: number): [number, number] => [Math.cos(t), Math.sin(t)];

  it('f = x + y trên đường tròn đơn vị: tới hạn tại t = π/4 (√2) và 5π/4 (−√2)', () => {
    const f = bienDichHam2('x + y');
    const ds = diemToiHanDocDuong(f, tron, [0, 2 * Math.PI], true);
    expect(ds).toHaveLength(2);
    const ts = ds.map((d) => d.t).sort((a, b) => a - b);
    expect(ts[0]).toBeCloseTo(Math.PI / 4, 6);
    expect(ts[1]).toBeCloseTo((5 * Math.PI) / 4, 6);
    const giaTri = ds.map((d) => d.f).sort((a, b) => a - b);
    expect(giaTri[0]).toBeCloseTo(-Math.SQRT2, 8);
    expect(giaTri[1]).toBeCloseTo(Math.SQRT2, 8);
  });

  it('f = x²y trên đoạn x + y = 3 (x từ 0 tới 3): tới hạn bên trong tại x = 2', () => {
    const f = bienDichHam2('x^2*y');
    const ds = diemToiHanDocDuong(f, (t) => [t, 3 - t], [0, 3], false);
    expect(ds).toHaveLength(1);
    expect(ds[0]!.p[0]).toBeCloseTo(2, 6);
    expect(ds[0]!.f).toBeCloseTo(4, 8);
  });

  it('độ lệch song song: 0 khi hai vectơ cùng phương, 1 khi vuông góc; nhân tử λ = ∇f·∇g/‖∇g‖²', () => {
    expect(doLechSongSong([1, 1], [2, 2])).toBeCloseTo(0, 12);
    expect(doLechSongSong([1, 1], [-3, -3])).toBeCloseTo(0, 12);
    expect(doLechSongSong([1, 0], [0, 5])).toBeCloseTo(1, 12);
    expect(nhanTuLagrange([1, 1], [2, 2])).toBeCloseTo(0.5, 12);
  });
});

describe('ứng viên GTLN – GTNN trên miền đóng, bị chặn', () => {
  it('f = x − x² + y² trên [0; 2] × [0; 1]: lớn nhất 5/4 tại (1/2; 1), nhỏ nhất −2 tại (2; 0)', () => {
    const mien: Mien = {
      trong: (x, y) => x >= 0 && x <= 2 && y >= 0 && y <= 1,
      khung: [
        [0, 2],
        [0, 1],
      ],
      canh: [
        { r: (t) => [t, 0], t: [0, 2] },
        { r: (t) => [2, t], t: [0, 1] },
        { r: (t) => [2 - t, 1], t: [0, 2] },
        { r: (t) => [0, 1 - t], t: [0, 1] },
      ],
    };
    const kq = ungVienGtln(bienDichHam2('x - x^2 + y^2'), mien);
    expect(kq.lonNhat.f).toBeCloseTo(1.25, 6);
    expect(kq.lonNhat.p[0]).toBeCloseTo(0.5, 5);
    expect(kq.lonNhat.p[1]).toBeCloseTo(1, 6);
    expect(kq.nhoNhat.f).toBeCloseTo(-2, 8);
    expect(kq.nhoNhat.p).toEqual([2, 0]);
    // điểm dừng (1/2; 0) nằm trên biên, nên không có điểm dừng bên trong
    expect(kq.ungVien.filter((u) => u.loai === 'trong')).toHaveLength(0);
    expect(kq.ungVien.filter((u) => u.loai === 'dinh')).toHaveLength(4);
  });

  it('f = x² + 2y² − x trên hình tròn đơn vị: điểm dừng (1/2; 0) cho min −1/4, max 9/4 trên biên', () => {
    const mien: Mien = {
      trong: (x, y) => x * x + y * y <= 1,
      khung: [
        [-1, 1],
        [-1, 1],
      ],
      canh: [{ r: (t) => [Math.cos(t), Math.sin(t)], t: [0, 2 * Math.PI], kin: true }],
    };
    const kq = ungVienGtln(bienDichHam2('x^2 + 2*y^2 - x'), mien);
    const trong = kq.ungVien.filter((u) => u.loai === 'trong');
    expect(trong).toHaveLength(1);
    expect(trong[0]!.p[0]).toBeCloseTo(0.5, 6);
    expect(trong[0]!.p[1]).toBeCloseTo(0, 6);
    expect(kq.nhoNhat.f).toBeCloseTo(-0.25, 8);
    expect(kq.lonNhat.f).toBeCloseTo(2.25, 8);
    expect(Math.abs(kq.lonNhat.p[1])).toBeCloseTo(Math.sqrt(3) / 2, 5);
    expect(kq.lonNhat.p[0]).toBeCloseTo(-0.5, 5);
  });
});

describe('số liệu các mẫu của minh hoạ chương 3 (đối chiếu lời giải tay)', () => {
  it('miền mẫu: chữ nhật 9 / 0, hình tròn 9/4 / −1/4, tam giác 6 / −1', async () => {
    const { MAU_MIEN } = await import('../../../src/components/tuong-tac/giai-tich-2/lib/mau-chuong-3');
    const dung: Record<string, [number, number]> = { 'chu-nhat': [9, 0], 'dia-tron': [2.25, -0.25], 'tam-giac': [6, -1] };
    for (const m of MAU_MIEN) {
      const kq = ungVienGtln(bienDichHam2(m.f), m.mien);
      expect(kq.lonNhat.f).toBeCloseTo(dung[m.id]![0], 6);
      expect(kq.nhoNhat.f).toBeCloseTo(dung[m.id]![1], 6);
    }
  });

  it('ràng buộc mẫu: Cobb–Douglas tiếp xúc tại (2; 2); gần gốc nhất trên xy = 1 là (1; 1)', async () => {
    const { MAU_RANG_BUOC } = await import('../../../src/components/tuong-tac/giai-tich-2/lib/mau-chuong-3');
    const cd = MAU_RANG_BUOC.find((m) => m.id === 'cobb-douglas')!;
    const a = diemToiHanDocDuong(bienDichHam2(cd.f), cd.r, cd.t, cd.kin);
    expect(a).toHaveLength(1);
    expect(a[0]!.p[0]).toBeCloseTo(2, 5);
    expect(a[0]!.p[1]).toBeCloseTo(2, 5);
    const gg = MAU_RANG_BUOC.find((m) => m.id === 'gan-goc')!;
    const b = diemToiHanDocDuong(bienDichHam2(gg.f), gg.r, gg.t, gg.kin);
    expect(b).toHaveLength(1);
    expect(b[0]!.p[0]).toBeCloseTo(1, 5);
    expect(b[0]!.f).toBeCloseTo(2, 8);
  });
});
