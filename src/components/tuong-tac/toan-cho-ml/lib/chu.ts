/** Định dạng số cho minh hoạ: dấu phẩy thập phân, dấu trừ “−”, số rất nhỏ coi là 0. */
export function so(x: number, chuSo = 2): string {
  if (!Number.isFinite(x)) return x > 0 ? '∞' : x < 0 ? '−∞' : '—';
  const k = 10 ** chuSo;
  let v = Math.round(x * k) / k;
  if (Math.abs(v) < 1e-12) v = 0;
  return String(v).replace('-', '−').replace('.', ',');
}

/** Số trong TeX: 0{,}5 */
export function soTex(x: number, chuSo = 2): string {
  return so(x, chuSo).replace('−', '-').replace(',', '{,}');
}

export const maTranTex = (A: number[][], chuSo = 2) =>
  `\\begin{pmatrix} ${A.map((h) => h.map((v) => soTex(v, chuSo)).join(' & ')).join(' \\\\ ')} \\end{pmatrix}`;

export const vectoTex = (v: number[], chuSo = 2) => `(${v.map((x) => soTex(x, chuSo)).join(';\\ ')})`;
