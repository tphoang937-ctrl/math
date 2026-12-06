import { describe, expect, it } from 'vitest';
import { docDaThuc, giaTri, daThucTex } from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/lib/bieu-thuc-m';
import { ps, toText } from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/lib/phan-so';

const tai = (s: string, m: number | [number, number]) => toText(giaTri(docDaThuc(s)!, Array.isArray(m) ? ps(m[0], m[1]) : ps(m)));

describe('đa thức theo tham số m (hệ số của hệ phương trình có tham số)', () => {
  it('hằng số và bậc nhất', () => {
    expect(tai('3', 7)).toBe('3');
    expect(tai('-2', 7)).toBe('−2');
    expect(tai('m', 7)).toBe('7');
    expect(tai('-m', 7)).toBe('−7');
    expect(tai('2m', 3)).toBe('6');
    expect(tai('-5m', [1, 5])).toBe('−1');
    expect(tai('2m-1', 2)).toBe('3');
    expect(tai('m + 1', -1)).toBe('0');
    expect(tai('1 - m', 4)).toBe('−3');
    expect(tai('4*m', 2)).toBe('8');
  });
  it('bậc cao và hệ số phân số', () => {
    expect(tai('m^2', -3)).toBe('9');
    expect(tai('m^2 - 1', [1, 2])).toBe('−3/4');
    expect(tai('1/2m', 4)).toBe('2');
    expect(tai('−3m', 2)).toBe('−6');
  });
  it('từ chối chuỗi không hợp lệ', () => {
    expect(docDaThuc('m*m')).toBeNull();
    expect(docDaThuc('2x')).toBeNull();
    expect(docDaThuc('')).toBeNull();
    expect(docDaThuc('m^')).toBeNull();
  });
  it('xuất LaTeX gọn', () => {
    expect(daThucTex(docDaThuc('2m-1')!)).toBe('2m - 1');
    expect(daThucTex(docDaThuc('-m')!)).toBe('-m');
    expect(daThucTex(docDaThuc('m^2 - 1')!)).toBe('m^{2} - 1');
    expect(daThucTex(docDaThuc('0')!)).toBe('0');
    expect(daThucTex(docDaThuc('1/2m')!)).toBe('\\frac{1}{2}m');
  });
});
