import { describe, expect, it } from 'vitest';
import { VI_TU_SO, phanViDu, bonDang } from '../../../src/components/tuong-tac/cau-truc-roi-rac/lib/keo-theo-so';

const P = (id: string) => VI_TU_SO[id]!.f;

describe('vị từ trên số nguyên dương', () => {
  it('các vị từ cơ bản tính đúng', () => {
    expect([1, 2, 3, 4, 9, 12].map(P('chan'))).toEqual([false, true, false, true, false, true]);
    expect([1, 2, 3, 4, 9, 15].map(P('nguyen-to'))).toEqual([false, true, true, false, false, false]);
    expect([1, 2, 4, 8, 9, 16].map(P('chinh-phuong'))).toEqual([true, false, true, false, true, true]);
    expect([3, 4, 6, 12].map(P('chia-het-6'))).toEqual([false, false, true, true]);
    expect([1, 2, 3, 4].map(P('binh-phuong-chan'))).toEqual([false, true, false, true]);
  });
});

describe('phản ví dụ của mệnh đề ∀n ∈ {1..N}, p(n) → q(n)', () => {
  it('n chẵn → n² chẵn: không có phản ví dụ, mệnh đề đảo cũng vậy', () => {
    expect(phanViDu(P('chan'), P('binh-phuong-chan'), 30)).toEqual([]);
    expect(phanViDu(P('binh-phuong-chan'), P('chan'), 30)).toEqual([]);
  });

  it('chia hết cho 4 → chẵn đúng; mệnh đề đảo sai với 2, 6, 10, …', () => {
    expect(phanViDu(P('chia-het-4'), P('chan'), 20)).toEqual([]);
    expect(phanViDu(P('chan'), P('chia-het-4'), 20)).toEqual([2, 6, 10, 14, 18]);
  });

  it('bốn dạng: phản đảo cùng phản ví dụ với mệnh đề gốc, đảo cùng với phản', () => {
    const d = bonDang(P('nguyen-to'), P('le'), 20);
    expect(d.goc).toEqual([2]);
    expect(d.phanDao).toEqual([2]);
    expect(d.dao).toEqual([1, 9, 15]);
    expect(d.phan).toEqual(d.dao);
  });
});
