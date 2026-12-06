import { describe, it, expect } from 'vitest';
import {
  range,
  truthSet,
  forall,
  exists,
  nested,
  MENH_DE_MOT_BIEN,
  MENH_DE_HAI_BIEN,
  compilePredicate,
} from '../../../src/components/tuong-tac/co-so-toan/lib/luong-tu';

const p1 = (id: string) => MENH_DE_MOT_BIEN.find((p) => p.id === id)!;
const p2 = (id: string) => MENH_DE_HAI_BIEN.find((p) => p.id === id)!;

describe('miền đúng và lượng từ một biến', () => {
  it('range gồm cả hai đầu mút', () => expect(range(-2, 2)).toEqual([-2, -1, 0, 1, 2]));
  it('miền đúng của x² < 5 trên [-5; 5]', () => {
    expect(truthSet(p1('binh-phuong-nho').test, range(-5, 5))).toEqual([-2, -1, 0, 1, 2]);
  });
  it('∀ trả về phản ví dụ nhỏ nhất, ∃ trả về nhân chứng nhỏ nhất', () => {
    const D = range(-5, 5);
    expect(forall(p1('binh-phuong-nho').test, D)).toEqual({ value: false, at: -5 });
    expect(exists(p1('binh-phuong-nho').test, D)).toEqual({ value: true, at: -2 });
    expect(forall((x) => x * x >= 0, D)).toEqual({ value: true });
    expect(exists((x) => x * x < 0, D)).toEqual({ value: false });
  });
  it('các mệnh đề mẫu đúng như mô tả', () => {
    const D = range(1, 30);
    expect(truthSet(p1('nguyen-to').test, D)).toEqual([2, 3, 5, 7, 11, 13, 17, 19, 23, 29]);
    expect(truthSet(p1('chia-het-3').test, range(-6, 6))).toEqual([-6, -3, 0, 3, 6]);
    expect(truthSet(p1('chan').test, range(-3, 3))).toEqual([-2, 0, 2]);
  });
  it('biểu thức tự nhập dùng cú pháp chung, có thêm phép chia lấy dư mod', () => {
    const f = compilePredicate('x^2 - 3*x + 2 == 0');
    expect(truthSet(f, range(-5, 5))).toEqual([1, 2]);
    expect(truthSet(compilePredicate('mod(x, 4) == 1'), range(-7, 9))).toEqual([-7, -3, 1, 5, 9]);
    expect(() => compilePredicate('x +')).toThrow();
  });
});

describe('lượng từ lồng nhau', () => {
  const D = range(-3, 3);
  it('∀x ∃y (x + y = 0) đúng, ∃y ∀x (x + y = 0) sai', () => {
    const P = p2('tong-bang-0').test;
    expect(nested(P, D, D, 'forall', 'exists').value).toBe(true);
    // đổi vai: ∃y ∀x — viết lại bằng vị từ hoán vị Q(y, x) = P(x, y)
    expect(nested((y, x) => P(x, y), D, D, 'exists', 'forall').value).toBe(false);
  });
  it('kết quả từng hàng kèm nhân chứng hoặc phản ví dụ', () => {
    const r = nested(p2('nho-hon').test, D, D, 'forall', 'exists'); // ∀x ∃y: x < y
    expect(r.value).toBe(false);
    expect(r.rows.find((row) => row.x === 3)).toEqual({ x: 3, value: false });
    expect(r.rows.find((row) => row.x === 0)).toEqual({ x: 0, value: true, at: 1 });
    expect(r.at).toBe(3);
    const s = nested(p2('nho-hon').test, D, D, 'exists', 'forall'); // ∃x ∀y: x < y — sai
    expect(s.value).toBe(false);
    expect(s.rows.find((row) => row.x === -3)).toEqual({ x: -3, value: false, at: -3 });
  });
});
