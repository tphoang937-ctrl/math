import { describe, it, expect } from 'vitest';
import {
  giaiBpt,
  docKhoang,
  docTap,
  hop,
  giao,
  hieu,
  bu,
  thuoc,
  vietTap,
  texTap,
  vietSo,
  type TapSo,
} from '../../../src/components/tuong-tac/co-so-toan/lib/khoang';

const v = (s: string) => vietTap(giaiBpt(s));

describe('giải bất phương trình bậc nhất, bậc hai, trị tuyệt đối', () => {
  it('bậc hai có hai nghiệm phân biệt, chặt và không chặt', () => {
    expect(v('x^2 - 7*x < 0')).toBe('(0, 7)');
    expect(v('x^2 - 1 < 0')).toBe('(−1, 1)');
    expect(v('x^2 - 2*x <= 0')).toBe('[0, 2]');
    expect(v('x^2 - 2*x - 8 <= 0')).toBe('[−2, 4]');
    expect(v('x^2 - 2*x - 8 > 0')).toBe('(−∞, −2) ∪ (4, +∞)');
    expect(v('x^2 - 2*x - 8 >= 0')).toBe('(−∞, −2] ∪ [4, +∞)');
  });
  it('hệ số âm, hai vế đều có biến, dạng tích', () => {
    expect(v('-x^2 + 4 >= 0')).toBe('[−2, 2]');
    expect(v('x^2 < 3*x - 2')).toBe('(1, 2)');
    expect(v('(x - 1)*(x + 3) > 0')).toBe('(−∞, −3) ∪ (1, +∞)');
  });
  it('nghiệm kép và vô nghiệm', () => {
    expect(v('x^2 <= 0')).toBe('{0}');
    expect(v('x^2 < 0')).toBe('∅');
    expect(v('x^2 > 0')).toBe('(−∞, 0) ∪ (0, +∞)');
    expect(v('x^2 - 2*x + 1 >= 0')).toBe('ℝ');
    expect(v('x^2 + 1 > 0')).toBe('ℝ');
    expect(v('x^2 + 1 <= 0')).toBe('∅');
  });
  it('bậc nhất và hằng', () => {
    expect(v('2*x - 3 >= 0')).toBe('[3/2, +∞)');
    expect(v('3 - x > 1')).toBe('(−∞, 2)');
    expect(v('0*x + 1 > 0')).toBe('ℝ');
    expect(v('x - x > 1')).toBe('∅');
  });
  it('trị tuyệt đối của biểu thức bậc nhất so với hằng', () => {
    expect(v('|x| <= 3')).toBe('[−3, 3]');
    expect(v('abs(x) <= 3')).toBe('[−3, 3]');
    expect(v('|x - 1| < 2')).toBe('(−1, 3)');
    expect(v('|2*x + 1| >= 3')).toBe('(−∞, −2] ∪ [1, +∞)');
    expect(v('|x| > 0')).toBe('(−∞, 0) ∪ (0, +∞)');
    expect(v('|x| < 0')).toBe('∅');
    expect(v('|x| >= -1')).toBe('ℝ');
    expect(v('|x - 2| <= 0')).toBe('{2}');
  });
  it('nghiệm vô tỉ viết bằng căn', () => {
    expect(v('x^2 - 2 < 0')).toBe('(−√2, √2)');
    expect(texTap(giaiBpt('x^2 - 2 < 0'))).toBe('\\left(-\\sqrt{2}, \\sqrt{2}\\right)');
    expect(v('x^2 - 2*x - 1 < 0')).toBe('(1 − √2, 1 + √2)');
    expect(v('2*x^2 - 1 >= 0')).toBe('(−∞, −√2/2] ∪ [√2/2, +∞)');
    expect(texTap(giaiBpt('2*x^2 - 2*x - 1 > 0'))).toBe('\\left(-\\infty, \\frac{1 - \\sqrt{3}}{2}\\right) \\cup \\left(\\frac{1 + \\sqrt{3}}{2}, +\\infty\\right)');
  });
  it('báo lỗi rõ ràng', () => {
    expect(() => giaiBpt('x^3 < 1')).toThrow(/bậc/);
    expect(() => giaiBpt('x + 1')).toThrow(/dấu so sánh/);
    expect(() => giaiBpt('x +* 1 < 0')).toThrow();
  });
});

describe('đọc tập viết bằng khoảng', () => {
  it('khoảng, đoạn, nửa khoảng, vô cực, hợp, tập rỗng, ℝ, điểm', () => {
    expect(vietTap(docKhoang('[-3, 0]'))).toBe('[−3, 0]');
    expect(vietTap(docKhoang('(-inf, 2]'))).toBe('(−∞, 2]');
    expect(vietTap(docKhoang('(1; +∞)'))).toBe('(1, +∞)');
    expect(vietTap(docKhoang('[0, 1) u [1, 2]'))).toBe('[0, 2]');
    expect(vietTap(docKhoang('∅'))).toBe('∅');
    expect(vietTap(docKhoang('R'))).toBe('ℝ');
    expect(vietTap(docKhoang('{3}'))).toBe('{3}');
    expect(vietTap(docKhoang('[2, 1]'))).toBe('∅');
  });
  it('docTap nhận cả bất phương trình lẫn khoảng', () => {
    expect(vietTap(docTap('x^2 - 1 < 0'))).toBe('(−1, 1)');
    expect(vietTap(docTap('(-1, 1)'))).toBe('(−1, 1)');
  });
});

describe('phép toán trên tập số', () => {
  const A = giaiBpt('|x| <= 3');
  const B = giaiBpt('x^2 - 7*x < 0');
  it('hợp, giao, hiệu đúng đầu mút', () => {
    expect(vietTap(hop(A, B))).toBe('[−3, 7)');
    expect(vietTap(giao(A, B))).toBe('(0, 3]');
    expect(vietTap(hieu(A, B))).toBe('[−3, 0]');
    expect(vietTap(hieu(B, A))).toBe('(3, 7)');
  });
  it('phần bù trong ℝ', () => {
    expect(vietTap(bu(docKhoang('[-2, 4]')))).toBe('(−∞, −2) ∪ (4, +∞)');
    expect(vietTap(bu(docKhoang('R')))).toBe('∅');
    expect(vietTap(bu(docKhoang('{0}')))).toBe('(−∞, 0) ∪ (0, +∞)');
  });
  it('ghép khoảng kề nhau, giữ lỗ hổng một điểm', () => {
    expect(vietTap(hop(docKhoang('(-1, 0)'), docKhoang('[0, 1)')))).toBe('(−1, 1)');
    expect(vietTap(hop(docKhoang('(-1, 0)'), docKhoang('(0, 1)')))).toBe('(−1, 0) ∪ (0, 1)');
    expect(vietTap(hieu(docKhoang('[0, 2]'), docKhoang('{1}')))).toBe('[0, 1) ∪ (1, 2]');
  });
  it('thuộc', () => {
    const S: TapSo = hieu(A, B);
    expect(thuoc(S, 0)).toBe(true);
    expect(thuoc(S, 0.5)).toBe(false);
    expect(thuoc(S, -3)).toBe(true);
    expect(thuoc(S, -3.0001)).toBe(false);
  });
  it('luật De Morgan trên ℝ kiểm bằng số', () => {
    const C = docKhoang('(-5, 1] u [2, 6)');
    expect(vietTap(bu(hop(A, C)))).toBe(vietTap(giao(bu(A), bu(C))));
    expect(vietTap(bu(giao(B, C)))).toBe(vietTap(hop(bu(B), bu(C))));
  });
});

describe('viết số', () => {
  it('số nguyên, phân số, căn, thập phân dấu phẩy', () => {
    expect(vietSo(-3)).toBe('−3');
    expect(vietSo(1.5)).toBe('3/2');
    expect(vietSo(-1 / 3)).toBe('−1/3');
    expect(vietSo(Math.sqrt(5))).toBe('√5');
    expect(vietSo(1 + Math.sqrt(2))).toBe('≈2,414');
  });
});
