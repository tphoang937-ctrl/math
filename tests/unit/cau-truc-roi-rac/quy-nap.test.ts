import { describe, expect, it } from 'vitest';
import { PRESET_QUY_NAP, kiemTra, dayDomino } from '../../../src/components/tuong-tac/cau-truc-roi-rac/lib/quy-nap';

describe('preset quy nạp: kiểm tra P(n) bằng số', () => {
  it('tổng 1 + … + n = n(n+1)/2 đúng với n = 1..50', () => {
    for (let n = 1; n <= 50; n++) expect(kiemTra(PRESET_QUY_NAP['tong-n']!, n).dung).toBe(true);
    expect(kiemTra(PRESET_QUY_NAP['tong-n']!, 4)).toMatchObject({ trai: 10, phai: 10 });
  });

  it('tổng bình phương và tổng i(i+1) (đề thi) đúng', () => {
    expect(kiemTra(PRESET_QUY_NAP['tong-binh-phuong']!, 3)).toMatchObject({ trai: 14, phai: 14, dung: true });
    expect(kiemTra(PRESET_QUY_NAP['tong-i-i1']!, 3)).toMatchObject({ trai: 20, phai: 20, dung: true });
    for (let n = 1; n <= 40; n++) {
      expect(kiemTra(PRESET_QUY_NAP['tong-binh-phuong']!, n).dung).toBe(true);
      expect(kiemTra(PRESET_QUY_NAP['tong-i-i1']!, n).dung).toBe(true);
    }
  });

  it('2^n > n² chỉ đúng từ n = 5 (n = 2, 3, 4 sai)', () => {
    const p = PRESET_QUY_NAP['hai-mu-n']!;
    expect(p.n0).toBe(5);
    expect([1, 2, 3, 4, 5, 6].map((n) => kiemTra(p, n).dung)).toEqual([true, false, false, false, true, true]);
  });

  it('bất đẳng thức tổng 1/k² ≤ 2 − 1/n (đề thi) đúng, dấu bằng tại n = 1', () => {
    const p = PRESET_QUY_NAP['nghich-dao-binh-phuong']!;
    expect(kiemTra(p, 1)).toMatchObject({ trai: 1, phai: 1, dung: true });
    for (let n = 1; n <= 200; n++) expect(kiemTra(p, n).dung).toBe(true);
  });

  it('"công thức" (n² + n + 2)/2: bước cơ sở sai nên mọi P(n) đều sai', () => {
    const p = PRESET_QUY_NAP['sai-co-so']!;
    for (let n = 1; n <= 20; n++) expect(kiemTra(p, n).dung).toBe(false);
  });

  it('n² + n + 41 là số nguyên tố: đúng tới n = 39, sai tại n = 40', () => {
    const p = PRESET_QUY_NAP['euler-41']!;
    for (let n = 1; n <= 39; n++) expect(kiemTra(p, n).dung).toBe(true);
    expect(kiemTra(p, 40).dung).toBe(false);
  });
});

describe('dãy domino', () => {
  it('quân n đổ khi quân đầu đổ và mọi quân trước đều đúng', () => {
    const d = dayDomino(PRESET_QUY_NAP['hai-mu-n']!, 1, 8);
    expect(d.map((x) => x.dung)).toEqual([true, false, false, false, true, true, true, true]);
    // bắt đầu từ n0 = 5: các quân từ 5 trở đi đổ
    const t = dayDomino(PRESET_QUY_NAP['hai-mu-n']!, 5, 8);
    expect(t.map((x) => x.do)).toEqual([true, true, true, true]);
  });

  it('chuỗi bị gãy: euler-41 dừng ở n = 40', () => {
    const d = dayDomino(PRESET_QUY_NAP['euler-41']!, 1, 42);
    expect(d.filter((x) => x.do).length).toBe(39);
    expect(d[39]).toMatchObject({ n: 40, dung: false, do: false });
    expect(d[40]!.do).toBe(false);
  });

  it('bước cơ sở sai thì không quân nào đổ', () => {
    expect(dayDomino(PRESET_QUY_NAP['sai-co-so']!, 1, 5).some((x) => x.do)).toBe(false);
  });
});
