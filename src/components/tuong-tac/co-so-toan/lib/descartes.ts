/**
 * Tích Descartes và tập các tập con của tập hữu hạn (phần tử là nhãn chữ).
 * Test: tests/unit/co-so-toan/descartes.test.ts.
 */
export type Cap = [string, string];

/** A × B, liệt kê theo thứ tự (a₁, b₁), (a₁, b₂), …, (a₂, b₁), … */
export function tich(A: string[], B: string[]): Cap[] {
  return A.flatMap((a) => B.map((b): Cap => [a, b]));
}

export const vietCap = ([a, b]: Cap) => `(${a}, ${b})`;
export const vietTapHuuHan = (S: string[]) => (S.length ? `{${S.join(', ')}}` : '∅');

/** Xâu nhị phân của S ⊂ X: kí tự thứ i là 1 khi phần tử thứ i của X thuộc S. */
export function maNhiPhan(X: string[], S: string[]): string {
  return X.map((x) => (S.includes(x) ? '1' : '0')).join('');
}

export function tuMa(X: string[], ma: string): string[] {
  return X.filter((_, i) => ma[i] === '1');
}

/** Mọi tập con của X, theo thứ tự xâu nhị phân 00…0, 00…1, …, 11…1. */
export function tapCon(X: string[]): string[][] {
  const n = X.length;
  const out: string[][] = [];
  for (let k = 0; k < 2 ** n; k++) out.push(tuMa(X, k.toString(2).padStart(n, '0')));
  return out;
}
