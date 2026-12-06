/**
 * Vị từ trên số nguyên dương và phản ví dụ của mệnh đề "∀n ∈ {1, …, N}, p(n) → q(n)"
 * cùng mệnh đề đảo, phản, phản đảo. Có test: tests/unit/cau-truc-roi-rac/keo-theo-so.test.ts.
 */

export type ViTu = (n: number) => boolean;

function laNguyenTo(n: number) {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
}

export const VI_TU_SO: Record<string, { ten: string; f: ViTu }> = {
  chan: { ten: 'n chẵn', f: (n) => n % 2 === 0 },
  le: { ten: 'n lẻ', f: (n) => n % 2 === 1 },
  'binh-phuong-chan': { ten: 'n² chẵn', f: (n) => (n * n) % 2 === 0 },
  'binh-phuong-le': { ten: 'n² lẻ', f: (n) => (n * n) % 2 === 1 },
  'chia-het-3': { ten: 'n chia hết cho 3', f: (n) => n % 3 === 0 },
  'chia-het-4': { ten: 'n chia hết cho 4', f: (n) => n % 4 === 0 },
  'chia-het-6': { ten: 'n chia hết cho 6', f: (n) => n % 6 === 0 },
  'nguyen-to': { ten: 'n là số nguyên tố', f: laNguyenTo },
  'chinh-phuong': { ten: 'n là số chính phương', f: (n) => Number.isInteger(Math.sqrt(n)) },
  'lon-hon-10': { ten: 'n > 10', f: (n) => n > 10 },
};

/** Các n trong 1..N làm p(n) đúng mà q(n) sai. */
export function phanViDu(p: ViTu, q: ViTu, N: number): number[] {
  const out: number[] = [];
  for (let n = 1; n <= N; n++) if (p(n) && !q(n)) out.push(n);
  return out;
}

export function bonDang(p: ViTu, q: ViTu, N: number) {
  const np: ViTu = (n) => !p(n);
  const nq: ViTu = (n) => !q(n);
  return {
    goc: phanViDu(p, q, N),
    dao: phanViDu(q, p, N),
    phan: phanViDu(np, nq, N),
    phanDao: phanViDu(nq, np, N),
  };
}
