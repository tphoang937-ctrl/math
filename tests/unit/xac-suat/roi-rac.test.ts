/** Test thư viện biến ngẫu nhiên rời rạc (src/components/tuong-tac/xac-suat/lib/roi-rac.ts). */
import { describe, expect, it } from 'vitest';
import {
  kiemTraBang,
  hamPhanPhoi,
  kyVong,
  phuongSai,
  kyVongHam,
  phanPhoiHam,
  mot,
  soLanThanhCong,
  khoangCachBienPhan,
  chuanHoa,
} from '../../../src/components/tuong-tac/xac-suat/lib/roi-rac';

const X = { x: [-200, -100, 100, 300], p: [0.2, 0.1, 0.2, 0.5] };
const Y = { x: [-200, -100, 200, 400], p: [0.3, 0.2, 0.1, 0.4] };

describe('kiemTraBang', () => {
  it('chấp nhận bảng hợp lệ, báo lỗi khi xác suất âm, tổng khác 1 hoặc giá trị trùng', () => {
    expect(kiemTraBang(X)).toBeNull();
    expect(kiemTraBang({ x: [0, 1], p: [0.5, 0.6] })).toMatch(/tổng/i);
    expect(kiemTraBang({ x: [0, 1], p: [-0.1, 1.1] })).toMatch(/âm/);
    expect(kiemTraBang({ x: [0, 0], p: [0.5, 0.5] })).toMatch(/trùng/);
    expect(kiemTraBang({ x: [0, 1], p: [1] })).toMatch(/độ dài/);
  });
});

describe('hamPhanPhoi F(t) = P(X ≤ t)', () => {
  it('là hàm bậc thang liên tục phải', () => {
    expect(hamPhanPhoi(X, -1000)).toBe(0);
    expect(hamPhanPhoi(X, -200)).toBeCloseTo(0.2, 12);
    expect(hamPhanPhoi(X, -150)).toBeCloseTo(0.2, 12);
    expect(hamPhanPhoi(X, 100)).toBeCloseTo(0.5, 12);
    expect(hamPhanPhoi(X, 299.99)).toBeCloseTo(0.5, 12);
    expect(hamPhanPhoi(X, 300)).toBeCloseTo(1, 12);
  });
});

describe('kỳ vọng, phương sai', () => {
  it('bài chọn dự án (đề cuối kỳ 2024-2025): E(X) = 120, E(Y) = 100', () => {
    expect(kyVong(X)).toBeCloseTo(120, 10);
    expect(kyVong(Y)).toBeCloseTo(100, 10);
    // E(X²) = 0,2·40000 + 0,1·10000 + 0,2·10000 + 0,5·90000 = 56000 → D = 56000 − 14400
    expect(phuongSai(X)).toBeCloseTo(41600, 8);
    // E(Y²) = 0,3·40000 + 0,2·10000 + 0,1·40000 + 0,4·160000 = 82000 → D = 82000 − 10000
    expect(phuongSai(Y)).toBeCloseTo(72000, 8);
  });
  it('xúc xắc: E = 3,5, D = 35/12; E(g(X)) với g(x) = x²', () => {
    const d = { x: [1, 2, 3, 4, 5, 6], p: Array(6).fill(1 / 6) };
    expect(kyVong(d)).toBeCloseTo(3.5, 12);
    expect(phuongSai(d)).toBeCloseTo(35 / 12, 12);
    expect(kyVongHam(d, (t) => t * t)).toBeCloseTo(91 / 6, 12);
  });
});

describe('phanPhoiHam', () => {
  it('gộp các giá trị trùng của g(X) và sắp tăng dần', () => {
    const d = { x: [-2, -1, 0, 1, 2], p: [0.1, 0.2, 0.3, 0.25, 0.15] };
    const g = phanPhoiHam(d, (t) => t * t);
    expect(g.x).toEqual([0, 1, 4]);
    expect(g.p[0]).toBeCloseTo(0.3, 12);
    expect(g.p[1]).toBeCloseTo(0.45, 12);
    expect(g.p[2]).toBeCloseTo(0.25, 12);
  });
});

describe('mot (giá trị có xác suất lớn nhất)', () => {
  it('trả về mọi giá trị đạt cực đại', () => {
    expect(mot(X)).toEqual([300]);
    expect(mot({ x: [0, 1, 2], p: [0.4, 0.2, 0.4] })).toEqual([0, 2]);
  });
});

describe('soLanThanhCong (tổng các Bernoulli độc lập, xác suất khác nhau)', () => {
  it('ba xạ thủ 0,9; 0,8; 0,7 (đề giữa kỳ 2024-2025)', () => {
    const d = soLanThanhCong([0.9, 0.8, 0.7]);
    expect(d.x).toEqual([0, 1, 2, 3]);
    const dung = [0.006, 0.092, 0.398, 0.504];
    d.p.forEach((q, i) => expect(q).toBeCloseTo(dung[i], 12));
    expect(kyVong(d)).toBeCloseTo(2.4, 12);
    // D = Σ p(1 − p) = 0,09 + 0,16 + 0,21
    expect(phuongSai(d)).toBeCloseTo(0.46, 12);
  });
  it('các xác suất bằng nhau cho lại phân phối nhị thức', () => {
    const d = soLanThanhCong([0.3, 0.3, 0.3, 0.3]);
    expect(d.p[2]).toBeCloseTo(6 * 0.09 * 0.49, 12);
  });
});

describe('khoangCachBienPhan', () => {
  it('bằng nửa tổng |p − q|', () => {
    expect(khoangCachBienPhan([0.5, 0.5], [0.5, 0.5])).toBe(0);
    expect(khoangCachBienPhan([1, 0], [0, 1])).toBeCloseTo(1, 12);
    expect(khoangCachBienPhan([0.2, 0.8], [0.5, 0.3, 0.2])).toBeCloseTo(0.5, 12);
  });
});

describe('chuanHoa', () => {
  it('chia trọng số cho tổng; trọng số bằng 0 hết thì trả phân phối đều', () => {
    expect(chuanHoa([1, 3])).toEqual([0.25, 0.75]);
    expect(chuanHoa([0, 0, 0, 0])).toEqual([0.25, 0.25, 0.25, 0.25]);
  });
});
