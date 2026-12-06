/**
 * Test cho logic chương Tối ưu (Toán cho ML), viết trước mã (TDD):
 * - Tập lồi và kiểm tra đoạn thẳng nằm trong tập
 * - Hàm lồi: dây cung (cát tuyến) nằm trên đồ thị, tiếp tuyến nằm dưới đồ thị
 * - Hướng giảm gradient: hàm bậc hai nghiêng, hồi quy logistic L2 (L-trơn, μ-lồi mạnh),
 *   Armijo backtracking, quán tính, SGD lô nhỏ, phân loại trạng thái (hội tụ / dao động / phân kỳ),
 *   và cận hội tụ lý thuyết O(1/k) & tuyến tính.
 */
import { describe, expect, it } from 'vitest';
import {
  MAU_TAP,
  MAU_HAM_LOI,
  MAU_GD,
  diemNoi,
  doanTrongTap,
  giaTriDayCung,
  kiemTraDayCung,
  giaTriTiepTuyen,
  kiemTraTiepTuyen,
  chayGD,
  phanLoaiQuyDao,
  canLoiTron,
  canLoiManh,
  uclnGradientSgdKyVong,
} from '../../../src/components/tuong-tac/toan-cho-ml/lib/toi-uu';

describe('Tập lồi', () => {
  it('tính tổ hợp lồi (1−λ)a + λb đúng ở hai đầu mút và trung điểm', () => {
    expect(diemNoi([1, 2], [5, 6], 0)).toEqual([1, 2]);
    expect(diemNoi([1, 2], [5, 6], 1)).toEqual([5, 6]);
    expect(diemNoi([1, 2], [5, 6], 0.25)).toEqual([2, 3]);
  });

  it('hình tròn và đa diện lồi: mọi đoạn nối hai điểm trong tập đều nằm trọn trong tập', () => {
    const tron = MAU_TAP.find((t) => t.id === 'dia-tron')!;
    const daGiac = MAU_TAP.find((t) => t.id === 'da-giac')!;
    expect(tron.loi).toBe(true);
    expect(daGiac.loi).toBe(true);
    expect(doanTrongTap(tron.trong, [-1, 0], [0, 1]).hopLe).toBe(true);
    expect(doanTrongTap(daGiac.trong, [-1, -1], [0.5, 0.8]).hopLe).toBe(true);
  });

  it('vành khăn và hình chữ L không lồi: phát hiện phần đoạn thẳng ra ngoài tập', () => {
    const vanh = MAU_TAP.find((t) => t.id === 'vanh-khan')!;
    const chuL = MAU_TAP.find((t) => t.id === 'chu-l')!;
    expect(vanh.loi).toBe(false);
    expect(chuL.loi).toBe(false);
    const kqVanh = doanTrongTap(vanh.trong, [-1.2, 0], [1.2, 0]);
    expect(kqVanh.hopLe).toBe(false);
    expect(kqVanh.viPham.length).toBeGreaterThan(0);

    const kqL = doanTrongTap(chuL.trong, [-0.5, 1.0], [1.0, -0.5]);
    expect(kqL.hopLe).toBe(false);
    expect(kqL.diemViPhamDau).toBeDefined();
  });
});

describe('Hàm lồi: dây cung và tiếp tuyến', () => {
  it('tính giá trị dây cung và độ chênh lệch với đồ thị', () => {
    const f = (x: number) => 0.5 * x * x;
    const kq = giaTriDayCung(f, -2, 2, 0.5);
    expect(kq.xLam).toBeCloseTo(0, 12);
    expect(kq.yDayCung).toBeCloseTo(2, 12);
    expect(kq.yHam).toBeCloseTo(0, 12);
    expect(kq.chenhLech).toBeCloseTo(2, 12);
  });

  it('các hàm lồi (parabol, mũ, logistic) không vi phạm dây cung và tiếp tuyến', () => {
    for (const id of ['parabol', 'mu', 'logistic']) {
      const m = MAU_HAM_LOI.find((p) => p.id === id)!;
      expect(m.loi).toBe(true);
      expect(kiemTraDayCung(m.f, m.x[0] + 0.2, m.x[1] - 0.2)).toEqual([]);
      expect(kiemTraTiepTuyen(m.f, m.df, m.x0, m.x)).toEqual([]);
    }
  });

  it('hàm không lồi (x³ − 3x, (x² − 1)²) phát hiện đoạn vi phạm dây cung và tiếp tuyến', () => {
    const bacBa = MAU_HAM_LOI.find((p) => p.id === 'bac-ba')!;
    expect(bacBa.loi).toBe(false);
    // Dây cung từ -2 đến 0: f(-2) = -2, f(0) = 0, tại x = -1: dây cung = -1 < f(-1) = 2 -> vi phạm!
    const vpDay = kiemTraDayCung(bacBa.f, -2, 0);
    expect(vpDay.length).toBeGreaterThan(0);
    // Tiếp tuyến tại x0 = 1: T(x) = -2, tại x = -2 có f(-2) = -2, tại x = -2.5 có f(-2.5) < -2 -> vi phạm!
    const vpTiep = kiemTraTiepTuyen(bacBa.f, bacBa.df, 1, [-2.5, 2.5]);
    expect(vpTiep.length).toBeGreaterThan(0);

    const T = giaTriTiepTuyen(bacBa.f, bacBa.df, 1, 2);
    expect(T).toBeCloseTo(-2, 12);
  });
});

describe('Hướng giảm gradient, cận hội tụ và các biến thể', () => {
  it('bát nghiêng (λ_min = 1, λ_max = 9, ngưỡng 2/9): η = 0,15 hội tụ, η = 0,25 phân kỳ, η = 2/9 dao động', () => {
    const m = MAU_GD.find((p) => p.id === 'bat-nghieng')!;
    expect(m.mu).toBeCloseTo(1, 12);
    expect(m.L).toBeCloseTo(9, 12);

    const kqHoiTu = chayGD(m, [2, 0.5], { phuongPhap: 'gd', eta: 0.15, soBuoc: 120 });
    expect(phanLoaiQuyDao(kqHoiTu, m)).toBe('hoi-tu');
    const cuoi = kqHoiTu[kqHoiTu.length - 1]!;
    expect(Math.hypot(cuoi[0], cuoi[1])).toBeLessThan(1e-4);

    const kqPhanKy = chayGD(m, [2, 0.5], { phuongPhap: 'gd', eta: 0.25, soBuoc: 80 });
    expect(phanLoaiQuyDao(kqPhanKy, m)).toBe('phan-ky');

    // Chọn điểm trên phương vectơ riêng ứng với λ_max = 9: [1, -1], bước đúng η = 2/9 => x_{k+1} = -x_k (dao động)
    const kqDaoDong = chayGD(m, [1, -1], { phuongPhap: 'gd', eta: 2 / 9, soBuoc: 20 });
    expect(phanLoaiQuyDao(kqDaoDong, m)).toBe('dao-dong');
  });

  it('trường hợp biên η = 2/L từ điểm mặc định: thành phần dốc dao động mãi, không gắn nhãn "đang giảm"', () => {
    // x₀ = (2,2; 0,4) có thành phần theo cả hai vectơ riêng; với η = 2/9 thành phần ứng với λ = 1 tắt dần
    // nhưng thành phần ứng với λ = 9 đổi dấu mãi với biên độ không đổi: f(x_k) − f* không về 0.
    const m = MAU_GD.find((p) => p.id === 'bat-nghieng')!;
    for (const soBuoc of [20, 40, 150]) {
      const q = chayGD(m, m.diem0, { phuongPhap: 'gd', eta: 2 / 9, soBuoc });
      expect(phanLoaiQuyDao(q, m)).toBe('dao-dong');
    }
    const qBatDet = chayGD(MAU_GD.find((p) => p.id === 'bat-det')!, [-2.4, 1.2], { phuongPhap: 'gd', eta: 2 / 16, soBuoc: 20 });
    expect(phanLoaiQuyDao(qBatDet, MAU_GD.find((p) => p.id === 'bat-det')!)).toBe('dao-dong');
  });

  it('quán tính vọt qua đáy một bước nhưng vẫn giảm mạnh: không gắn nhãn "dao động"', () => {
    const m = MAU_GD.find((p) => p.id === 'bat-det')!;
    const q = chayGD(m, m.diem0, { phuongPhap: 'momentum', eta: 0.06, gamma: 0.7, soBuoc: 20 });
    expect(phanLoaiQuyDao(q, m)).toBe('dang-giam');
  });

  it('hồi quy logistic L2: L-trơn và μ-lồi mạnh, quỹ đạo với η ≤ 1/L thoả mãn cả hai cận lý thuyết', () => {
    const m = MAU_GD.find((p) => p.id === 'hoi-quy-logistic')!;
    expect(m.loi).toBe(true);
    expect(m.L).toBeDefined();
    expect(m.mu).toBeDefined();
    expect(m.xStar).toBeDefined();

    // Kiểm tra cực tiểu xStar có gradient ≈ 0
    const gStar = m.grad(m.xStar![0], m.xStar![1]);
    expect(Math.hypot(gStar[0], gStar[1])).toBeLessThan(1e-9);

    const eta = 1 / m.L!;
    const x0: [number, number] = [-2, 1.5];
    const q = chayGD(m, x0, { phuongPhap: 'gd', eta, soBuoc: 80 });
    const dist0 = Math.hypot(x0[0] - m.xStar![0], x0[1] - m.xStar![1]);

    for (let k = 1; k < q.length; k++) {
      const gap = m.f(q[k]![0], q[k]![1]) - m.fMin;
      expect(gap).toBeLessThanOrEqual(canLoiTron(m.L!, dist0, eta, k) + 1e-12);
      expect(gap).toBeLessThanOrEqual(canLoiManh(m.L!, m.mu!, dist0, eta, k) + 1e-12);
    }
  });

  it('Armijo backtracking tự thu nhỏ bước lớn để hội tụ trên bát dẹt', () => {
    const m = MAU_GD.find((p) => p.id === 'bat-det')!;
    // Với η khởi đầu = 0,5 (lớn hơn ngưỡng 0,125 nhiều), GD thường sẽ phân kỳ nhưng Armijo vẫn hội tụ
    const q = chayGD(m, [-2, 1.5], { phuongPhap: 'armijo', eta: 0.5, soBuoc: 120 });
    expect(phanLoaiQuyDao(q, m)).toBe('hoi-tu');
  });

  it('quán tính giúp giảm sai số nhanh hơn GD thường trên bát dẹt κ = 16', () => {
    const m = MAU_GD.find((p) => p.id === 'bat-det')!;
    const x0: [number, number] = [-2.5, 0.8];
    const eta = 0.06;
    const qGD = chayGD(m, x0, { phuongPhap: 'gd', eta, soBuoc: 25 });
    const qMom = chayGD(m, x0, { phuongPhap: 'momentum', eta, gamma: 0.7, soBuoc: 25 });
    const fGD = m.f(qGD[qGD.length - 1]![0], qGD[qGD.length - 1]![1]);
    const fMom = m.f(qMom[qMom.length - 1]![0], qMom[qMom.length - 1]![1]);
    expect(fMom).toBeLessThan(fGD);
  });

  it('SGD lô nhỏ: trung bình gradient trên mọi lô cỡ b bằng đúng toàn bộ gradient ∇f(w)', () => {
    const m = MAU_GD.find((p) => p.id === 'hoi-quy-logistic')!;
    const w: [number, number] = [0.7, -0.4];
    const gFull = m.grad(w[0], w[1]);
    const gMean = uclnGradientSgdKyVong(m.thanhPhan!, w, 2);
    expect(gMean[0]).toBeCloseTo(gFull[0], 12);
    expect(gMean[1]).toBeCloseTo(gFull[1], 12);

    const qSgd = chayGD(m, [-1.5, 1.0], { phuongPhap: 'sgd', eta: 0.5, soBuoc: 60, coLo: 2, hatGiong: 42 });
    expect(qSgd.length).toBe(61);
  });
});
