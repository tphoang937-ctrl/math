/** Tiện ích hiển thị dùng chung cho minh hoạ Giải tích 1. */
const SUB = '₀₁₂₃₄₅₆₇₈₉';

/** 120 → "₁₂₀" (chỉ số dưới Unicode, dùng trong văn bản thường). */
export function chiSoDuoi(n: number): string {
  return String(n)
    .split('')
    .map((c) => (c >= '0' && c <= '9' ? SUB[Number(c)] : c))
    .join('');
}

import type { KieuDonDieu } from './day-so';

export const TEN_DON_DIEU: Record<KieuDonDieu, string> = {
  'tang-ngat': 'tăng ngặt',
  tang: 'tăng (không ngặt)',
  'giam-ngat': 'giảm ngặt',
  giam: 'giảm (không ngặt)',
  'khong-don-dieu': 'không đơn điệu',
};

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';

/** 12 → "¹²" (số mũ Unicode). */
export function muTren(n: number): string {
  return String(n)
    .split('')
    .map((c) => (c >= '0' && c <= '9' ? SUP[Number(c)] : c))
    .join('');
}

/** Làm tròn để hiển thị: tránh dạng mũ cho số rất gần 0 (−1e−9 → "0"). */
export function lamTron(x: number, chuSo = 3): number {
  const p = 10 ** chuSo;
  const r = Math.round(x * p) / p;
  return r === 0 ? 0 : r;
}
