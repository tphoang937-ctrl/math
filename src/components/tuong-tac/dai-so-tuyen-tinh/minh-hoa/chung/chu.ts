/** Chỉ số dưới bằng ký tự Unicode: chiSo(12) = "₁₂". */
export const chiSo = (n: number) => String(n).replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[Number(d)]!);

/** Số nguyên/thực dạng Việt: dấu trừ Unicode. */
export const so = (x: number) => (Object.is(x, -0) ? '0' : String(x).replace('-', '−').replace('.', ','));

/** Thừa số trong một tích: số âm đặt trong ngoặc. */
export const thuaSo = (s: string) => (s.startsWith('−') ? `(${s})` : s);

/** Toạ độ điểm dạng "(x; y)" (dấu chấm phẩy để không lẫn với dấu phẩy thập phân). */
export const diem = (p: number[]) => `(${p.map((x) => so(Math.round(x * 100) / 100 + 0)).join('; ')})`;
