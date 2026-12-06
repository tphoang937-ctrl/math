/** Công thức xác suất toàn phần, Bayes và bài toán xét nghiệm (độ nhạy, độ đặc hiệu). */

function kiemTraHe(prior: number[]) {
  const s = prior.reduce((a, b) => a + b, 0);
  if (Math.abs(s - 1) > 1e-9 || prior.some((p) => p < 0)) throw new Error('Các xác suất tiên nghiệm phải không âm và có tổng bằng 1 (hệ đầy đủ).');
}

/** P(A) = Σ P(H_i) P(A | H_i) */
export function toanPhan(prior: number[], like: number[]): number {
  kiemTraHe(prior);
  return prior.reduce((s, p, i) => s + p * like[i]!, 0);
}

/** P(H_i | A) = P(H_i) P(A | H_i) / P(A) */
export function bayesHauNghiem(prior: number[], like: number[]): number[] {
  const pa = toanPhan(prior, like);
  return prior.map((p, i) => (p * like[i]!) / pa);
}

/**
 * Xét nghiệm: tỉ lệ bệnh p, độ nhạy se = P(+ | bệnh), độ đặc hiệu sp = P(− | không bệnh).
 * Trả về xác suất dương tính, giá trị tiên đoán dương (PPV), âm (NPV) và bốn ô của bảng 2×2.
 */
export function xetNghiem(p: number, se: number, sp: number) {
  const o = { benhDuong: p * se, benhAm: p * (1 - se), khoeDuong: (1 - p) * (1 - sp), khoeAm: (1 - p) * sp };
  const pDuong = o.benhDuong + o.khoeDuong;
  return { o, pDuong, ppv: pDuong > 0 ? o.benhDuong / pDuong : NaN, npv: 1 - pDuong > 0 ? o.khoeAm / (1 - pDuong) : NaN };
}
