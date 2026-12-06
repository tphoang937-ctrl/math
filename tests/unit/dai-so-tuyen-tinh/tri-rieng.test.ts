import { describe, expect, it } from 'vitest';
import { ps, toText } from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/lib/phan-so';
import { tuSo, nhanMaTran, nghichDao, bangNhau } from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/lib/ma-tran';
import {
  daThucDacTrung,
  nghiemHuuTi,
  phanTichCheoHoa,
  triRieng2,
} from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/lib/tri-rieng';

const txt = (p: { t: bigint; m: bigint }[]) => p.map(toText);

describe('daThucDacTrung: hệ số của det(A − λI), heSo[k] là hệ số của λ^k', () => {
  it('ma trận 2×2: λ² − (tr A)λ + det A', () => {
    expect(txt(daThucDacTrung(tuSo([[4, -2], [1, 1]])))).toEqual(['6', '−5', '1']);
  });
  it('ma trận 3×3: dấu (−1)^n ở hệ số bậc cao nhất', () => {
    // A = [[1,0,2],[1,-1,1],[2,0,1]]: det(A − λI) = −(λ + 1)²(λ − 3) = −λ³ + λ² + 5λ + 3
    expect(txt(daThucDacTrung(tuSo([[1, 0, 2], [1, -1, 1], [2, 0, 1]])))).toEqual(['3', '5', '1', '−1']);
  });
  it('ma trận có phần tử phân số', () => {
    expect(txt(daThucDacTrung([[ps(1, 2), ps(0)], [ps(0), ps(1, 3)]]))).toEqual(['1/6', '−5/6', '1']);
  });
});

describe('nghiemHuuTi: nghiệm hữu tỉ kèm bội', () => {
  it('−(λ + 1)²(λ − 3)', () => {
    const r = nghiemHuuTi([ps(3), ps(5), ps(1), ps(-1)]);
    expect(r.map((x) => [toText(x.gia_tri), x.boi])).toEqual([
      ['−1', 2],
      ['3', 1],
    ]);
    expect(r.reduce((s, x) => s + x.boi, 0)).toBe(3);
  });
  it('bỏ qua nghiệm vô tỉ (λ² − 2)', () => {
    expect(nghiemHuuTi([ps(-2), ps(0), ps(1)])).toEqual([]);
  });
  it('nghiệm phân số và nghiệm 0', () => {
    // λ(2λ − 1) = 2λ² − λ
    expect(nghiemHuuTi([ps(0), ps(-1), ps(2)]).map((x) => toText(x.gia_tri))).toEqual(['0', '1/2']);
  });
});

describe('phanTichCheoHoa', () => {
  it('chéo hoá được: P⁻¹AP = D, không gian riêng có số chiều bằng bội', () => {
    const A = tuSo([[1, 0, 2], [1, -1, 1], [2, 0, 1]]);
    const k = phanTichCheoHoa(A);
    expect(k.cheoHoaDuoc).toBe(true);
    expect(k.triRieng.map((t) => [toText(t.gia_tri), t.boiDaiSo, t.coSo.length])).toEqual([
      ['−1', 2, 2],
      ['3', 1, 1],
    ]);
    const Pinv = nghichDao(k.P!)!;
    expect(bangNhau(nhanMaTran(nhanMaTran(Pinv, A), k.P!), k.D!)).toBe(true);
  });
  it('không chéo hoá được khi số chiều không gian riêng nhỏ hơn bội', () => {
    const k = phanTichCheoHoa(tuSo([[2, 1], [0, 2]]));
    expect(k.cheoHoaDuoc).toBe(false);
    expect(k.triRieng[0]!.boiDaiSo).toBe(2);
    expect(k.triRieng[0]!.coSo.length).toBe(1);
    expect(k.P).toBeNull();
  });
  it('báo đủ nghiệm hữu tỉ hay không', () => {
    const k = phanTichCheoHoa(tuSo([[0, -1], [1, 0]]));
    expect(k.duNghiemHuuTi).toBe(false);
    expect(k.cheoHoaDuoc).toBe(false);
  });
});

describe('triRieng2: trị riêng thực của ma trận 2×2 (số thực)', () => {
  it('ma trận đối xứng', () => {
    const r = triRieng2([[2, 1], [1, 2]]);
    expect(r.map((x) => x.gia_tri)).toEqual([3, 1]);
    const v = r[0]!.vecto;
    expect(Math.abs(v[0] - v[1])).toBeLessThan(1e-9);
    expect(Math.hypot(v[0], v[1])).toBeCloseTo(1);
  });
  it('phép quay không có trị riêng thực', () => {
    expect(triRieng2([[0, -1], [1, 0]])).toEqual([]);
  });
  it('phép trượt: một trị riêng kép, một phương riêng', () => {
    const r = triRieng2([[1, 1], [0, 1]]);
    expect(r).toHaveLength(1);
    expect(r[0]!.gia_tri).toBe(1);
    expect(Math.abs(r[0]!.vecto[1])).toBeLessThan(1e-9);
  });
  it('ma trận vô hướng: mọi phương đều riêng', () => {
    const r = triRieng2([[2, 0], [0, 2]]);
    expect(r).toHaveLength(1);
    expect(r[0]!.moiPhuong).toBe(true);
  });
});
