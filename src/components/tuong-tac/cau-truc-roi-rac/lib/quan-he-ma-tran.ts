/**
 * Quan hệ hai ngôi trên {1, …, n} dưới dạng ma trận Boole (chương Quan hệ):
 * hợp thành (tích Boole), quan hệ ngược, bao đóng phản xạ / đối xứng / bắc cầu (Warshall từng bước),
 * bao đóng tương đương và các lớp. Có test: tests/unit/cau-truc-roi-rac/quan-he-ma-tran.test.ts.
 */
export type MaTranBool = boolean[][];

const rong = (n: number): MaTranBool =>
  Array.from({ length: n }, () => Array(n).fill(false) as boolean[]);
const sao = (M: MaTranBool): MaTranBool => M.map((h) => [...h]);

/** Ma trận từ danh sách cặp (nhãn 1..n). */
export function tuCap(n: number, cap: [number, number][]): MaTranBool {
  const M = rong(n);
  for (const [a, b] of cap) M[a - 1]![b - 1] = true;
  return M;
}

/** Danh sách cặp (nhãn 1..n), theo thứ tự hàng rồi cột. */
export function thanhCap(M: MaTranBool): [number, number][] {
  return M.flatMap((h, i) =>
    h.flatMap((v, j) => (v ? [[i + 1, j + 1] as [number, number]] : [])),
  );
}

/** Quan hệ ngược R⁻¹: chuyển vị. */
export function nghichDao(M: MaTranBool): MaTranBool {
  return M.map((h, i) => h.map((_, j) => M[j]![i]!));
}

/** Tích Boole M_R ⊙ M_S = ma trận của S ∘ R = {(a, c) | ∃ b: a R b và b S c}. */
export function nhanBoole(R: MaTranBool, S: MaTranBool): MaTranBool {
  const n = R.length;
  return R.map((h) =>
    Array.from({ length: n }, (_, j) => h.some((v, k) => v && S[k]![j]!)),
  );
}

export function hopMaTran(A: MaTranBool, B: MaTranBool): MaTranBool {
  return A.map((h, i) => h.map((v, j) => v || B[i]![j]!));
}

export function baoDongPhanXa(M: MaTranBool): MaTranBool {
  return M.map((h, i) => h.map((v, j) => v || i === j));
}

export function baoDongDoiXung(M: MaTranBool): MaTranBool {
  return hopMaTran(M, nghichDao(M));
}

/**
 * Thuật toán Warshall: W₀ = M; bước k thêm (i, j) khi có i → k và k → j trong W_{k−1}.
 * Trả về [W₀, W₁, …, Wₙ] kèm các cặp mới thêm ở mỗi bước (nhãn 1..n).
 */
export function warshall(
  M: MaTranBool,
): { M: MaTranBool; moi: [number, number][] }[] {
  const n = M.length;
  const out = [{ M: sao(M), moi: [] as [number, number][] }];
  let W = sao(M);
  for (let k = 0; k < n; k++) {
    const T = sao(W);
    const moi: [number, number][] = [];
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++)
        if (!W[i]![j] && W[i]![k] && W[k]![j]) {
          T[i]![j] = true;
          moi.push([i + 1, j + 1]);
        }
    W = T;
    out.push({ M: sao(W), moi });
  }
  return out;
}

/** Bao đóng tương đương: bắc cầu của (bao đóng đối xứng của bao đóng phản xạ). */
export function baoDongTuongDuong(M: MaTranBool): MaTranBool {
  const b = warshall(baoDongDoiXung(baoDongPhanXa(M)));
  return b[b.length - 1]!.M;
}

/** Các lớp (nhãn 1..n) của một quan hệ tương đương cho bởi ma trận. */
export function lopTuMaTran(M: MaTranBool): number[][] {
  const lop: number[][] = [];
  const da = new Set<number>();
  for (let i = 0; i < M.length; i++) {
    if (da.has(i)) continue;
    const L = M[i]!.flatMap((v, j) => (v ? [j] : []));
    for (const j of L) da.add(j);
    lop.push(L.map((j) => j + 1));
  }
  return lop;
}
