/**
 * Định dạng số theo kiểu Việt Nam: dấu phẩy thập phân, bỏ số 0 thừa.
 * fmt(0.5) === "0,5", fmt(2) === "2", fmt(Math.PI, 3) === "3,142"
 */
export function fmt(x: number, digits = 3): string {
  if (Number.isNaN(x)) return 'không xác định';
  if (x === Infinity) return '+∞';
  if (x === -Infinity) return '−∞';
  const abs = Math.abs(x);
  let s: string;
  if (abs !== 0 && (abs < 10 ** -digits || abs >= 1e7)) {
    s = x.toExponential(Math.max(1, digits - 1)).replace(/\.?0+e/, 'e');
  } else {
    s = x.toFixed(digits);
    if (s.includes('.')) s = s.replace(/0+$/, '').replace(/\.$/, '');
  }
  if (s === '-0') s = '0';
  return s.replace('-', '−').replace('.', ',');
}
