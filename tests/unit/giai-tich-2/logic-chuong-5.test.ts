/**
 * Test cho logic minh hoạ chương 5 của Giải tích 2 (viết trước mã):
 * trường vectơ 2D (div, rot, quỹ đạo hạt), tích phân đường loại một và loại hai, công tích luỹ,
 * công thức Green (lưu số và thông lượng) trên miền chọn được,
 * tích phân mặt (diện tích, loại một, thông lượng), công thức Gauss–Ostrogradski và Stokes bằng số.
 * Giá trị đúng tính tay (ghi trong từng test), nhiều giá trị trùng câu Thực chiến của chương.
 */
import { describe, expect, it } from 'vitest';
import {
  bienDichTruong2,
  divSo,
  rotSo,
  buocRK4,
  quyDao,
  tichPhanDuongLoai1,
  tichPhanDuongLoai2,
  congTichLuy,
  thongLuongQuaDuong,
  tichPhanKep,
  bienMien,
  type Mien,
  kiemGreen,
  TRUONG_MAU,
  DUONG_MAU,
  luoiMuiTen,
  luoiGiaTri,
} from '../../../src/components/tuong-tac/giai-tich-2/lib/truong-vecto';
import {
  bienDichTruong3,
  div3So,
  rot3So,
  thongLuongMat,
  dienTichMat,
  tichPhanMatLoai1,
  dia,
  phapTuyen,
  matCau,
  thongLuongHop,
  tichPhanBoiBaHop,
  tichPhanBoiBaCau,
  luuSo3,
  bienDia,
} from '../../../src/components/tuong-tac/giai-tich-2/lib/thong-luong';

const PI = Math.PI;

describe('trường vectơ 2D: div và rot bằng sai phân', () => {
  it('F = (−y, x) là trường quay: div = 0, rot = 2 ở mọi điểm', () => {
    const F = bienDichTruong2('-y', 'x');
    expect(F(1, 2)).toEqual([-2, 1]);
    expect(divSo(F, [0.3, -1.2])).toBeCloseTo(0, 6);
    expect(rotSo(F, [0.3, -1.2])).toBeCloseTo(2, 6);
  });
  it('F = (x, y) là trường nguồn: div = 2, rot = 0', () => {
    const F = bienDichTruong2('x', 'y');
    expect(divSo(F, [1, 1])).toBeCloseTo(2, 6);
    expect(rotSo(F, [1, 1])).toBeCloseTo(0, 6);
  });
  it('F = (x²y, −xy²) tại (1, 2): div = 2xy − 2xy = 0, rot = −y² − x² = −5', () => {
    const F = bienDichTruong2('x^2*y', '-x*y^2');
    expect(divSo(F, [1, 2])).toBeCloseTo(0, 5);
    expect(rotSo(F, [1, 2])).toBeCloseTo(-5, 5);
  });
  it('các trường mẫu đều có id, tên, P, Q biên dịch được', () => {
    expect(TRUONG_MAU.length).toBeGreaterThanOrEqual(4);
    for (const m of TRUONG_MAU) {
      const F = bienDichTruong2(m.P, m.Q);
      expect(F(0.37, -0.81).every(Number.isFinite)).toBe(true);
    }
  });
});

describe('lưới mũi tên và lưới màu để vẽ trường', () => {
  it('lưới n × n mũi tên đặt ở tâm ô, mũi tên dài nhất bằng 0,8 cỡ ô, cùng hướng với F', () => {
    const F = bienDichTruong2('x', 'y');
    const ds = luoiMuiTen(F, [-2, 2], [-2, 2], 4);
    expect(ds.length).toBe(16);
    const dai = ds.map((m) => Math.hypot(m.q[0] - m.p[0], m.q[1] - m.p[1]));
    expect(Math.max(...dai)).toBeCloseTo(0.8, 9);
    const m = ds.find((d) => d.p[0] === 1.5 && d.p[1] === 0.5)!;
    expect((m.q[1] - m.p[1]) / (m.q[0] - m.p[0])).toBeCloseTo(1 / 3, 9);
    expect(m.doLon).toBeCloseTo(Math.hypot(1.5, 0.5), 9);
  });
  it('bỏ qua điểm trường không xác định (xoáy điểm tại gốc)', () => {
    const F = bienDichTruong2('-y/(x^2+y^2)', 'x/(x^2+y^2)');
    const ds = luoiMuiTen(F, [-1, 1], [-1, 1], 3);
    expect(ds.length).toBe(8);
  });
  it('lưới giá trị: các ô với giá trị g tại tâm và giá trị tuyệt đối lớn nhất', () => {
    const L = luoiGiaTri((x, y) => x + y, [0, 2], [0, 2], 2);
    expect(L.o.length).toBe(4);
    expect(L.o.find((c) => c.x[0] === 1 && c.y[0] === 1)!.v).toBeCloseTo(3, 12);
    expect(L.maxAbs).toBeCloseTo(3, 12);
  });
});

describe('quỹ đạo hạt theo trường (Runge–Kutta 4)', () => {
  it('trường quay (−y, x): hạt đi trên đường tròn, sau thời gian 2π trở về chỗ cũ', () => {
    const F = bienDichTruong2('-y', 'x');
    const n = 400;
    const pts = quyDao(F, [1, 0], (2 * PI) / n, n);
    expect(pts.length).toBe(n + 1);
    const cuoi = pts[n]!;
    expect(cuoi[0]).toBeCloseTo(1, 6);
    expect(cuoi[1]).toBeCloseTo(0, 6);
    for (const p of pts) expect(Math.hypot(p[0], p[1])).toBeCloseTo(1, 6);
  });
  it('trường (x, 0): x(t) = x₀eᵗ', () => {
    const F = bienDichTruong2('x', '0');
    let p: [number, number] = [1, 0.5];
    for (let i = 0; i < 100; i++) p = buocRK4(F, p, 0.01);
    expect(p[0]).toBeCloseTo(Math.E, 6);
    expect(p[1]).toBeCloseTo(0.5, 12);
  });
  it('dừng khi hạt ra khỏi khung', () => {
    const F = bienDichTruong2('1', '0');
    const pts = quyDao(F, [0, 0], 0.1, 1000, [
      [-1, 1],
      [-1, 1],
    ]);
    expect(pts.length).toBeLessThan(20);
    expect(pts[pts.length - 1]![0]).toBeLessThanOrEqual(1.1);
  });
});

describe('tích phân đường loại một', () => {
  it('độ dài nửa đường tròn bán kính 2 là 2π', () => {
    const C = { r: (t: number): [number, number] => [2 * Math.cos(t), 2 * Math.sin(t)], t: [0, PI] as [number, number] };
    expect(tichPhanDuongLoai1(() => 1, C)).toBeCloseTo(2 * PI, 6);
  });
  it('∫ (x + y) ds trên đoạn từ (0, 0) tới (1, 1) bằng √2', () => {
    const C = { r: (t: number): [number, number] => [t, t], t: [0, 1] as [number, number] };
    expect(tichPhanDuongLoai1((x, y) => x + y, C)).toBeCloseTo(Math.SQRT2, 8);
  });
});

describe('tích phân đường loại hai và công tích luỹ', () => {
  const tron = (R: number) => ({ r: (t: number): [number, number] => [R * Math.cos(t), R * Math.sin(t)], t: [0, 2 * PI] as [number, number] });
  it('lưu số của (−y, x) quanh đường tròn đơn vị (ngược chiều kim đồng hồ) là 2π', () => {
    expect(tichPhanDuongLoai2(bienDichTruong2('-y', 'x'), tron(1))).toBeCloseTo(2 * PI, 6);
  });
  it('∮ x²y dx − xy² dy trên x² + y² = 25 bằng −625π/2', () => {
    expect(tichPhanDuongLoai2(bienDichTruong2('x^2*y', '-x*y^2'), tron(5))).toBeCloseTo((-625 * PI) / 2, 4);
  });
  it('trường gradient ∇(xy) = (y, x): công từ (0, 0) tới (1, 1) bằng 1 theo đoạn thẳng lẫn parabol', () => {
    const F = bienDichTruong2('y', 'x');
    const doan = { r: (t: number): [number, number] => [t, t], t: [0, 1] as [number, number] };
    const parabol = { r: (t: number): [number, number] => [t, t * t], t: [0, 1] as [number, number] };
    expect(tichPhanDuongLoai2(F, doan)).toBeCloseTo(1, 8);
    expect(tichPhanDuongLoai2(F, parabol)).toBeCloseTo(1, 8);
  });
  it('trường (−y, x) không bảo toàn: từ (1, 0) tới (−1, 0) theo nửa trên được π, theo nửa dưới được −π', () => {
    const F = bienDichTruong2('-y', 'x');
    const tren = { r: (t: number): [number, number] => [Math.cos(t), Math.sin(t)], t: [0, PI] as [number, number] };
    const duoi = { r: (t: number): [number, number] => [Math.cos(t), -Math.sin(t)], t: [0, PI] as [number, number] };
    expect(tichPhanDuongLoai2(F, tren)).toBeCloseTo(PI, 6);
    expect(tichPhanDuongLoai2(F, duoi)).toBeCloseTo(-PI, 6);
  });
  it('công tích luỹ tăng dần từ 0 tới tổng, cùng số mốc', () => {
    const F = bienDichTruong2('-y', 'x');
    const { t, W } = congTichLuy(F, tron(1), 200);
    expect(t.length).toBe(201);
    expect(W.length).toBe(201);
    expect(W[0]).toBe(0);
    expect(W[100]!).toBeCloseTo(PI, 4);
    expect(W[200]!).toBeCloseTo(2 * PI, 4);
  });
  it('thông lượng của (x, y) ra khỏi đường tròn bán kính 2 là 8π (= ∬ div = 2·4π)', () => {
    expect(thongLuongQuaDuong(bienDichTruong2('x', 'y'), tron(2))).toBeCloseTo(8 * PI, 5);
  });
  it('các đường mẫu có tham số hoá và khoảng tham số hợp lệ', () => {
    expect(DUONG_MAU.length).toBeGreaterThanOrEqual(3);
    for (const d of DUONG_MAU) {
      expect(d.t[1]).toBeGreaterThan(d.t[0]);
      expect(d.r(d.t[0]).every(Number.isFinite)).toBe(true);
    }
  });
});

describe('tích phân kép trên miền và biên định hướng dương', () => {
  it('diện tích hình tròn bán kính 3, hình chữ nhật 2×3, elip bán trục 2 và 1', () => {
    expect(tichPhanKep(() => 1, { loai: 'tron', tam: [1, -1], R: 3 })).toBeCloseTo(9 * PI, 6);
    expect(tichPhanKep(() => 1, { loai: 'chu-nhat', x: [0, 2], y: [0, 3] })).toBeCloseTo(6, 8);
    expect(tichPhanKep(() => 1, { loai: 'elip', tam: [0, 0], a: 2, b: 1 })).toBeCloseTo(2 * PI, 6);
  });
  it('∬ (x² + y²) trên hình tròn tâm O bán kính 2 bằng 8π', () => {
    expect(tichPhanKep((x, y) => x * x + y * y, { loai: 'tron', tam: [0, 0], R: 2 })).toBeCloseTo(8 * PI, 5);
  });
  it('biên của miền đi ngược chiều kim đồng hồ: ∮ x dy = diện tích', () => {
    const F = bienDichTruong2('0', 'x');
    const ds: Mien[] = [
      { loai: 'tron', tam: [0.5, 0.2], R: 1.5 },
      { loai: 'chu-nhat', x: [0, 2], y: [0, 3] },
      { loai: 'elip', tam: [0, 0], a: 2, b: 1 },
    ];
    for (const mien of ds) {
      expect(tichPhanDuongLoai2(F, bienMien(mien))).toBeCloseTo(tichPhanKep(() => 1, mien), 4);
    }
  });
});

describe('kiểm công thức Green bằng số', () => {
  it('(2y − eˣ)dx + (7x + eʸ)dy trên đường tròn bán kính 4: hai vế đều bằng 80π', () => {
    const k = kiemGreen(bienDichTruong2('2*y - exp(x)', '7*x + exp(y)'), { loai: 'tron', tam: [0, 0], R: 4 });
    expect(k.luuSo).toBeCloseTo(80 * PI, 3);
    expect(k.rotKep).toBeCloseTo(80 * PI, 3);
  });
  it('(5y − 6ˣ)dx + (10x + 6ʸ)dy trên đường tròn bán kính 6: hai vế đều bằng 180π', () => {
    const k = kiemGreen(bienDichTruong2('5*y - 6^x', '10*x + 6^y'), { loai: 'tron', tam: [0, 0], R: 6 });
    expect(k.luuSo / (180 * PI)).toBeCloseTo(1, 4);
    expect(k.rotKep / (180 * PI)).toBeCloseTo(1, 4);
  });
  it('3x²dx + x³dy trên biên hình chữ nhật [0; 2] × [0; 3]: hai vế bằng 24', () => {
    const k = kiemGreen(bienDichTruong2('3*x^2', 'x^3'), { loai: 'chu-nhat', x: [0, 2], y: [0, 3] });
    expect(k.luuSo).toBeCloseTo(24, 4);
    expect(k.rotKep).toBeCloseTo(24, 4);
  });
  it('dạng thông lượng: ∮ F·n ds = ∬ div F (trường (x³, y³) trên hình tròn bán kính 1: 3π/2)', () => {
    const k = kiemGreen(bienDichTruong2('x^3', 'y^3'), { loai: 'tron', tam: [0, 0], R: 1 });
    expect(k.thongLuong).toBeCloseTo((3 * PI) / 2, 4);
    expect(k.divKep).toBeCloseTo((3 * PI) / 2, 4);
  });
  it('trường xoáy (−y, x)/(x² + y²) có rot = 0 ngoài gốc nhưng lưu số quanh gốc là 2π: Green không áp dụng được', () => {
    const F = bienDichTruong2('-y/(x^2+y^2)', 'x/(x^2+y^2)');
    expect(rotSo(F, [0.7, -0.4])).toBeCloseTo(0, 5);
    const quanhGoc = kiemGreen(F, { loai: 'tron', tam: [0, 0], R: 1 });
    expect(quanhGoc.luuSo).toBeCloseTo(2 * PI, 4);
    expect(quanhGoc.chuaDiemKyDi).toBe(true);
    const tranhGoc = kiemGreen(F, { loai: 'tron', tam: [3, 0], R: 1 });
    expect(tranhGoc.luuSo).toBeCloseTo(0, 5);
    expect(tranhGoc.chuaDiemKyDi).toBe(false);
  });
});

describe('trường vectơ 3D: div và rot', () => {
  it('F = (yz, xz, xy) = ∇(xyz): div = 0, rot = 0', () => {
    const F = bienDichTruong3('y*z', 'x*z', 'x*y');
    expect(div3So(F, [1, 2, 3])).toBeCloseTo(0, 5);
    rot3So(F, [1, 2, 3]).forEach((c) => expect(c).toBeCloseTo(0, 5));
  });
  it('F = (−y, x, z): div = 1, rot = (0, 0, 2)', () => {
    const F = bienDichTruong3('-y', 'x', 'z');
    expect(div3So(F, [0.5, 0.1, -2])).toBeCloseTo(1, 6);
    const r = rot3So(F, [0.5, 0.1, -2]);
    expect(r[0]).toBeCloseTo(0, 6);
    expect(r[1]).toBeCloseTo(0, 6);
    expect(r[2]).toBeCloseTo(2, 6);
  });
});

describe('tích phân mặt', () => {
  it('pháp tuyến đơn vị theo góc (θ từ trục Oz, φ quanh Oz)', () => {
    const n = phapTuyen(PI / 2, 0);
    expect(n[0]).toBeCloseTo(1, 12);
    expect(n[2]).toBeCloseTo(0, 12);
  });
  it('trường đều (0, 0, 1) qua đĩa bán kính 1 nghiêng góc θ: thông lượng π cos θ', () => {
    const F = bienDichTruong3('0', '0', '1');
    expect(thongLuongMat(F, dia([0, 0, 0], 1, 0, 0))).toBeCloseTo(PI, 4);
    expect(thongLuongMat(F, dia([0, 0, 0], 1, PI / 3, 0.7))).toBeCloseTo(PI / 2, 4);
    expect(thongLuongMat(F, dia([0, 0, 0], 1, PI / 2, 0))).toBeCloseTo(0, 6);
  });
  it('diện tích mặt cầu bán kính 2 là 16π; đới cầu x² + y² + z² = 25 giữa z = 2 và z = 4 có diện tích 20π', () => {
    expect(dienTichMat(matCau(2))).toBeCloseTo(16 * PI, 3);
    const doi = { r: (u: number, v: number): [number, number, number] => [Math.sqrt(25 - v * v) * Math.cos(u), Math.sqrt(25 - v * v) * Math.sin(u), v], u: [0, 2 * PI] as [number, number], v: [2, 4] as [number, number] };
    expect(dienTichMat(doi)).toBeCloseTo(20 * PI, 3);
  });
  it('∬ z² dS trên mặt nón z = √(x² + y²), z ≤ 4 bằng 128√2π', () => {
    const non = { r: (u: number, v: number): [number, number, number] => [v * Math.cos(u), v * Math.sin(u), v], u: [0, 2 * PI] as [number, number], v: [0, 4] as [number, number] };
    expect(tichPhanMatLoai1((_x, _y, z) => z * z, non) / (128 * Math.SQRT2 * PI)).toBeCloseTo(1, 4);
  });
  it('thông lượng của (x, y, z) ra khỏi mặt cầu bán kính R bằng 4πR³', () => {
    const F = bienDichTruong3('x', 'y', 'z');
    expect(thongLuongMat(F, matCau(1.5)) / (4 * PI * 1.5 ** 3)).toBeCloseTo(1, 4);
  });
});

describe('công thức Gauss–Ostrogradski và Stokes bằng số', () => {
  it('(x², y², z²) trên hộp [0;1]×[0;2]×[0;3] hướng ra ngoài: thông lượng = ∭ div = 36', () => {
    const F = bienDichTruong3('x^2', 'y^2', 'z^2');
    const hop: [[number, number], [number, number], [number, number]] = [
      [0, 1],
      [0, 2],
      [0, 3],
    ];
    expect(thongLuongHop(F, hop)).toBeCloseTo(36, 4);
    expect(tichPhanBoiBaHop((x, y, z) => div3So(F, [x, y, z]), hop)).toBeCloseTo(36, 4);
  });
  it('∭ trên quả cầu: thể tích quả cầu bán kính 2 là 32π/3', () => {
    expect(tichPhanBoiBaCau(() => 1, 2)).toBeCloseTo((32 * PI) / 3, 3);
  });
  it('Stokes: lưu số của (−y, x, z) quanh biên đĩa nghiêng = ∬ rot F · n dS = 2π r² cos θ', () => {
    const F = bienDichTruong3('-y', 'x', 'z');
    const th = PI / 4;
    const S = dia([0.2, -0.1, 0.5], 1.2, th, 1.1);
    const luu = luuSo3(F, bienDia([0.2, -0.1, 0.5], 1.2, th, 1.1));
    const thong = thongLuongMat((x, y, z) => rot3So(F, [x, y, z]), S);
    expect(luu).toBeCloseTo(2 * PI * 1.44 * Math.cos(th), 3);
    expect(thong).toBeCloseTo(luu, 3);
  });
});
