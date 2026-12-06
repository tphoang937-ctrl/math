/** Test cho logic minh hoạ chương 3 (giới hạn, liên tục) của Giải tích 1 — viết trước mã. */
import { describe, expect, it } from 'vitest';
import { compile, compileFn } from '../../../src/lib/expr';
import {
  CAP_VCB,
  HAM_GHEP_MAU,
  danhGiaHamGhep,
  chiaDoi,
  CHIA_DOI_MAU,
} from '../../../src/components/tuong-tac/giai-tich-1/lib/gioi-han';

describe('id mẫu không mã hoá thông tin đề thi', () => {
  it('không có id dạng gk23, ck24… (loại kỳ thi + năm)', () => {
    for (const m of [...CAP_VCB, ...HAM_GHEP_MAU, ...CHIA_DOI_MAU]) {
      expect(m.id).not.toMatch(/^(gk|ck)\d/);
    }
  });
});

describe('cặp vô cùng bé mẫu', () => {
  for (const c of CAP_VCB) {
    it(`${c.id}: α/β → ${c.gioiHanTiSo} khi x → 0`, () => {
      const a = compileFn(c.alpha);
      const b = compileFn(c.beta);
      for (const x of [1e-3, -1e-3]) {
        expect(a(x) / b(x)).toBeCloseTo(c.gioiHanTiSo, 2);
      }
      expect(c.tuongDuong).toBe(Math.abs(c.gioiHanTiSo - 1) < 1e-12);
    });
  }
});

describe('hàm ghép có tham số m', () => {
  for (const H of HAM_GHEP_MAU) {
    const ms = H.mLienTuc === 'moi-m' ? [-1, 0, 1.5] : H.mLienTuc;
    it(`${H.id}: liên tục đúng với m ghi trong mẫu`, () => {
      for (const m of ms) expect(danhGiaHamGhep(H, m).lienTuc).toBe(true);
      if (H.mLienTuc !== 'moi-m') {
        for (const m of H.mLienTuc) expect(danhGiaHamGhep(H, m + 0.5).lienTuc).toBe(false);
      }
    });
    it(`${H.id}: khả vi đúng với m ghi trong mẫu, f'(a) đúng`, () => {
      for (const m of H.mKhaVi) {
        const r = danhGiaHamGhep(H, m);
        expect(r.khaVi).toBe(true);
        expect(r.daoHamTrai).toBeCloseTo(H.daoHam!, 3);
        expect(r.daoHamPhai).toBeCloseTo(H.daoHam!, 3);
      }
      for (const m of ms.filter((m) => !H.mKhaVi.includes(m))) {
        expect(danhGiaHamGhep(H, m).khaVi).toBe(false);
      }
    });
  }
  it('đánh giá hàm ghép (x − 3)² / 2m + 1 với m = 0 (không liên tục)', () => {
    const H = HAM_GHEP_MAU.find((h) => h.id === 'binh-phuong-3')!;
    const r = danhGiaHamGhep(H, 0);
    expect(r.gioiHanTrai).toBeCloseTo(1, 6);
    expect(r.gioiHanPhai).toBeCloseTo(0, 6);
    expect(r.giaTri).toBeCloseTo(0, 12);
    expect(r.lienTuc).toBe(false);
    expect(r.khaVi).toBe(false);
  });
  it('biểu thức trong mẫu dùng được biến x và m', () => {
    for (const H of HAM_GHEP_MAU) {
      expect(() => compile(H.trai, ['x', 'm'])).not.toThrow();
      expect(() => compile(H.phai, ['x', 'm'])).not.toThrow();
      expect(() => compile(H.taiA, ['x', 'm'])).not.toThrow();
    }
  });
});

describe('chia đôi', () => {
  it('x² − 2 trên [1, 2]: các đoạn lồng nhau chứa √2, độ dài giảm một nửa', () => {
    const b = chiaDoi((x) => x * x - 2, 1, 2, 20);
    expect(b).toHaveLength(21);
    expect(b[0]).toEqual({ a: 1, b: 2 });
    expect(b[1]).toEqual({ a: 1, b: 1.5 });
    expect(b[2]).toEqual({ a: 1.25, b: 1.5 });
    for (const d of b) {
      expect(d.a).toBeLessThanOrEqual(Math.SQRT2);
      expect(d.b).toBeGreaterThanOrEqual(Math.SQRT2);
    }
    expect(b[20]!.b - b[20]!.a).toBeCloseTo(2 ** -20, 15);
  });
  it('dừng khi trúng nghiệm đúng', () => {
    const b = chiaDoi((x) => x - 1.5, 1, 2, 10);
    expect(b.at(-1)).toEqual({ a: 1.5, b: 1.5 });
  });
  it('nghiệm nằm ở đầu mút trái: không bỏ mất nghiệm', () => {
    const b = chiaDoi((x) => x, 0, 1, 5);
    expect(b.at(-1)).toEqual({ a: 0, b: 0 });
  });
  it('nghiệm nằm ở đầu mút phải: không bỏ mất nghiệm', () => {
    const b = chiaDoi((x) => x - 1, 0, 1, 5);
    expect(b.at(-1)).toEqual({ a: 1, b: 1 });
  });
  it('báo lỗi khi f(a), f(b) cùng dấu', () => {
    expect(() => chiaDoi((x) => x * x + 1, -1, 1, 5)).toThrow(/cùng dấu/);
  });
});
