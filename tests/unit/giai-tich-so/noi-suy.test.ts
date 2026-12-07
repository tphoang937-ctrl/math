/**
 * Thư viện nội suy (chương 4 Giải tích số). Viết trước mã; giá trị đối chiếu tính tay hoặc tính độc lập.
 */
import { describe, expect, it } from 'vitest';
import {
  coSoLagrange,
  lagrange,
  bangTySaiPhan,
  heSoNewton,
  giaTriNewton,
  heSoLuyThua,
  bangSaiPhan,
  mocDeu,
  mocChebyshev,
  omega,
  saiSoCucDai,
  hoanhDoHopLe,
} from '../../../src/components/tuong-tac/giai-tich-so/lib/noi-suy';

const f4 = (x: number) => x ** 4 - 3 * x ** 2 + 2;
const runge = (x: number) => 1 / (1 + 25 * x * x);

describe('đa thức cơ sở Lagrange', () => {
  const xs = [-1, 0, 1, 2];
  it('ℓᵢ(xⱼ) = δᵢⱼ', () => {
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) expect(coSoLagrange(xs, i, xs[j]!)).toBeCloseTo(i === j ? 1 : 0, 14);
  });
  it('tổng các ℓᵢ bằng 1 tại mọi x', () => {
    for (const x of [-3, 0.37, 5]) expect(xs.reduce((s, _, i) => s + coSoLagrange(xs, i, x), 0)).toBeCloseTo(1, 12);
  });
  it('ℓ₁(x) với mốc −1, 0, 1 là 1 − x²', () => {
    expect(coSoLagrange([-1, 0, 1], 1, 0.5)).toBeCloseTo(0.75, 14);
  });
});

describe('đa thức nội suy Lagrange', () => {
  it('f(x) = x⁴ − 3x² + 2 tại −1, 0, 1: P₂(x) = 2 − 2x²', () => {
    const xs = [-1, 0, 1];
    const ys = xs.map(f4);
    for (const x of [-2, 0.3, 1.7]) expect(lagrange(xs, ys, x)).toBeCloseTo(2 - 2 * x * x, 12);
  });
  it('đi qua mọi mốc', () => {
    const xs = [0, 0.5, 1.5, 2];
    const ys = [1, -2, 3, 0.5];
    xs.forEach((x, i) => expect(lagrange(xs, ys, x)).toBeCloseTo(ys[i]!, 12));
  });
  it('tái tạo đúng đa thức bậc ≤ n (tính duy nhất)', () => {
    const xs = [-1, 0, 1, 2, 30];
    const ys = xs.map(f4);
    for (const x of [-0.5, 3, 10]) expect(lagrange(xs, ys, x)).toBeCloseTo(f4(x), 6);
  });
});

describe('tỷ sai phân và dạng Newton', () => {
  const xs = [-1, 0, 1, 2];
  const ys = xs.map(f4); // 0, 2, 0, 6
  it('bảng tỷ sai phân: cột k chứa f[xᵢ, …, xᵢ₊ₖ]', () => {
    const T = bangTySaiPhan(xs, ys);
    expect(T[0]).toEqual([0, 2, 0, 6]);
    expect(T[1]).toEqual([2, -2, 6]);
    expect(T[2]).toEqual([-2, 4]);
    expect(T[3]).toEqual([2]);
  });
  it('hệ số Newton là đường chéo trên của bảng', () => {
    expect(heSoNewton(xs, ys)).toEqual([0, 2, -2, 2]);
  });
  it('giá trị theo sơ đồ Horner lồng nhau khớp Lagrange', () => {
    const c = heSoNewton(xs, ys);
    for (const x of [-1.3, 0.25, 2.8]) expect(giaTriNewton(xs, c, x)).toBeCloseTo(lagrange(xs, ys, x), 12);
  });
  it('hệ số theo luỹ thừa: P₃(x) = 2 − 2x − 2x² + 2x³', () => {
    const a = heSoLuyThua(xs, ys);
    expect(a).toHaveLength(4);
    [2, -2, -2, 2].forEach((v, i) => expect(a[i]).toBeCloseTo(v, 12));
  });
  it('tỷ sai phân không phụ thuộc thứ tự mốc', () => {
    const c1 = heSoNewton([0, 1, 3], [1, 3, 2]);
    const c2 = heSoNewton([3, 0, 1], [2, 1, 3]);
    expect(c1[2]).toBeCloseTo(c2[2]!, 14);
  });
  it('tỷ sai phân cấp n của đa thức bậc n bằng hệ số cao nhất', () => {
    const xs5 = [0, 0.3, 1, 1.4, 2.2];
    const c = heSoNewton(xs5, xs5.map(f4));
    expect(c[4]).toBeCloseTo(1, 10);
  });
});

describe('sai phân hữu hạn (mốc cách đều)', () => {
  it('bảng sai phân tiến của e^(−x²) tại 0,6; 0,8; 1; 1,2', () => {
    const ys = [0.6, 0.8, 1, 1.2].map((x) => Math.exp(-x * x));
    const D = bangSaiPhan(ys);
    expect(D[1]![0]).toBeCloseTo(-0.1703839, 6);
    expect(D[2]![0]).toBeCloseTo(0.0109709, 6);
    expect(D[3]![0]).toBeCloseTo(0.0174904, 6);
  });
  it('Δᵏyᵢ = k! hᵏ f[xᵢ, …, xᵢ₊ₖ]', () => {
    const xs = [1, 1.5, 2, 2.5];
    const ys = xs.map(Math.log);
    const D = bangSaiPhan(ys);
    const T = bangTySaiPhan(xs, ys);
    expect(D[3]![0]).toBeCloseTo(6 * 0.5 ** 3 * T[3]![0]!, 12);
  });
});

describe('mốc nội suy', () => {
  it('mốc đều gồm n + 1 điểm, có hai đầu mút', () => {
    expect(mocDeu(4, 0, 2)).toEqual([0, 0.5, 1, 1.5, 2]);
  });
  it('3 mốc Chebyshev trên [−1; 1] là ±√3/2 và 0', () => {
    const m = mocChebyshev(2, -1, 1).sort((a, b) => a - b);
    expect(m[0]).toBeCloseTo(-Math.sqrt(3) / 2, 14);
    expect(m[1]).toBeCloseTo(0, 14);
    expect(m[2]).toBeCloseTo(Math.sqrt(3) / 2, 14);
  });
  it('mốc Chebyshev đổi biến sang [a; b]', () => {
    const m = mocChebyshev(2, 0, 4).sort((a, b) => a - b);
    expect(m[0]).toBeCloseTo(2 - Math.sqrt(3), 14);
    expect(m[2]).toBeCloseTo(2 + Math.sqrt(3), 14);
  });
  it('nội suy x⁴ tại 3 mốc Chebyshev cho (3/4)x²', () => {
    const xs = mocChebyshev(2, -1, 1);
    expect(lagrange(xs, xs.map((x) => x ** 4), 0.6)).toBeCloseTo(0.75 * 0.36, 12);
  });
  it('max |ω| trên [−1; 1] với n + 1 mốc Chebyshev bằng 2⁻ⁿ', () => {
    const xs = mocChebyshev(5, -1, 1);
    expect(saiSoCucDai((x) => omega(xs, x), () => 0, -1, 1, 4000)).toBeCloseTo(2 ** -5, 5);
  });
});

describe('hiện tượng Runge', () => {
  it('mốc đều n = 10: sai số cực đại ≈ 1,9157', () => {
    const xs = mocDeu(10, -1, 1);
    const ys = xs.map(runge);
    expect(saiSoCucDai(runge, (x) => lagrange(xs, ys, x), -1, 1, 20000)).toBeCloseTo(1.91566, 3);
  });
  it('mốc Chebyshev n = 10: sai số cực đại ≈ 0,1092', () => {
    const xs = mocChebyshev(10, -1, 1);
    const ys = xs.map(runge);
    expect(saiSoCucDai(runge, (x) => lagrange(xs, ys, x), -1, 1, 20000)).toBeCloseTo(0.10915, 3);
  });
  it('mốc đều n = 20 tệ hơn nhiều (≈ 59,8), Chebyshev tốt hơn (≈ 0,0153)', () => {
    const e = mocDeu(20, -1, 1);
    const c = mocChebyshev(20, -1, 1);
    expect(saiSoCucDai(runge, (x) => lagrange(e, e.map(runge), x), -1, 1, 20000)).toBeGreaterThan(50);
    expect(saiSoCucDai(runge, (x) => lagrange(c, c.map(runge), x), -1, 1, 20000)).toBeCloseTo(0.01533, 3);
  });
});

describe('viết đa thức thành chữ', () => {
  it('bỏ hệ số 0, hệ số ±1, dấu trừ dài, số mũ chỉ số trên', async () => {
    const { vietDaThuc } = await import('../../../src/components/tuong-tac/giai-tich-so/lib/noi-suy');
    expect(vietDaThuc([2, 0, -2])).toBe('2 − 2x²');
    expect(vietDaThuc([2, -2, -2, 2])).toBe('2 − 2x − 2x² + 2x³');
    expect(vietDaThuc([0, 1, 0, 0, -0.5])).toBe('x − 0,5x⁴');
    expect(vietDaThuc([0, 0, 0])).toBe('0');
    expect(vietDaThuc([1e-13, -1])).toBe('−x');
  });
});

describe('hoanhDoHopLe: giữ các mốc kéo được có hoành độ phân biệt', () => {
  const xaNhau = (x: number, khac: number[], d: number) => khac.every((t) => Math.abs(x - t) >= d - 1e-12);
  it('không trùng mốc khác khi hai mốc khác cách nhau đúng khoảng tối thiểu (lỗi cũ: đẩy qua lại rồi trùng)', () => {
    const khac = [0.1, 0, 2];
    const x = hoanhDoHopLe(khac, 0.05, -2.5, 2.5, 0.1);
    expect(x).not.toBeNull();
    expect(xaNhau(x!, khac, 0.1)).toBe(true);
  });
  it('vị trí hợp lệ thì giữ nguyên; bị chặn trong đoạn cho phép; chọn chỗ hợp lệ gần nhất', () => {
    expect(hoanhDoHopLe([0, 1], 0.5, -2, 2, 0.1)).toBe(0.5);
    expect(hoanhDoHopLe([0], 5, -2, 2, 0.1)).toBe(2);
    expect(hoanhDoHopLe([0, 1], 0.96, -2, 2, 0.1)).toBeCloseTo(0.9, 12);
  });
  it('không còn chỗ thì trả null', () => {
    expect(hoanhDoHopLe([0, 0.1, 0.2], 0.1, 0, 0.2, 0.1)).toBeNull();
  });
});
