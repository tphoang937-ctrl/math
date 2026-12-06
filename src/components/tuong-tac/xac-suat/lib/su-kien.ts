/** Biến cố trên không gian mẫu tung hai xúc xắc Ω = {(i, j): 1 ≤ i, j ≤ 6}, mọi kết quả đồng khả năng. */
export type Outcome = [number, number];
export type Test = (i: number, j: number) => boolean;

export const SU_KIEN: { id: string; ten: string; test: Test }[] = [
  { id: 'dau-chan', ten: 'Xúc xắc thứ nhất ra mặt chẵn', test: (i) => i % 2 === 0 },
  { id: 'thu-hai-le', ten: 'Xúc xắc thứ hai ra mặt lẻ', test: (_i, j) => j % 2 === 1 },
  { id: 'tong-7', ten: 'Tổng hai mặt bằng 7', test: (i, j) => i + j === 7 },
  { id: 'tong-8', ten: 'Tổng hai mặt bằng 8', test: (i, j) => i + j === 8 },
  { id: 'tong-lon', ten: 'Tổng hai mặt ≥ 9', test: (i, j) => i + j >= 9 },
  { id: 'co-mat-6', ten: 'Có ít nhất một mặt 6', test: (i, j) => i === 6 || j === 6 },
  { id: 'hai-mat-bang', ten: 'Hai mặt bằng nhau', test: (i, j) => i === j },
  { id: 'dau-lon-hon', ten: 'Mặt thứ nhất lớn hơn mặt thứ hai', test: (i, j) => i > j },
];

export type PhepToan = 'hop' | 'giao' | 'hieu' | 'doi';
export const TEN_PHEP_TOAN: Record<PhepToan, string> = {
  hop: 'A ∪ B (A hoặc B)',
  giao: 'A ∩ B (A và B)',
  hieu: 'A \\ B (A mà không B)',
  doi: 'Ā (không A)',
};

export function outcomes(): Outcome[] {
  const out: Outcome[] = [];
  for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) out.push([i, j]);
  return out;
}

export function combine(op: PhepToan, A: Test, B: Test): Test {
  if (op === 'hop') return (i, j) => A(i, j) || B(i, j);
  if (op === 'giao') return (i, j) => A(i, j) && B(i, j);
  if (op === 'hieu') return (i, j) => A(i, j) && !B(i, j);
  return (i, j) => !A(i, j);
}

export const count = (A: Test) => outcomes().filter(([i, j]) => A(i, j)).length;
export const prob = (A: Test) => count(A) / 36;

/** P(A | B) = |AB| / |B|; NaN nếu B rỗng. */
export function condProb(A: Test, B: Test): number {
  const b = count(B);
  return b === 0 ? NaN : count(combine('giao', A, B)) / b;
}

export function isIndependent(A: Test, B: Test): boolean {
  return count(combine('giao', A, B)) * 36 === count(A) * count(B);
}
