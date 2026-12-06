/**
 * Độ tương phản của hệ màu (token trong src/styles/global.css) đạt WCAG AA ở cả hai giao diện:
 * chữ thường ≥ 4,5:1; viền điều khiển, vòng focus, nét đồ thị ≥ 3:1 (WCAG 1.4.11).
 * Mỗi token màu khai báo một lần dạng `--ten: light-dark(<sáng>, <tối>);`. Viết trước khi đổi token (TDD).
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync(new URL('../../src/styles/global.css', import.meta.url), 'utf8');

function token(ten: string): [string, string] {
  const m = new RegExp(`--${ten}:\\s*light-dark\\(\\s*(#[0-9a-fA-F]{6})\\s*,\\s*(#[0-9a-fA-F]{6})\\s*\\)`).exec(css);
  if (!m) throw new Error(`thiếu token --${ten}: light-dark(#xxxxxx, #xxxxxx)`);
  return [m[1], m[2]];
}

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const lum = (hex: string) => {
  const [r, g, b] = rgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const tuongPhan = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
/** color-mix(in srgb, mau p%, nen) */
const tron = (mau: string, nen: string, p: number) =>
  '#' + rgb(mau).map((v, i) => Math.round(v * p + rgb(nen)[i] * (1 - p)).toString(16).padStart(2, '0')).join('');

const NEN = ['nen', 'nen-hop', 'nen-2'];
const CHU = ['chu', 'chu-nhat', 'chinh', 'tot', 'xau', 'phu', 'nhan'];
const LOAI_HOP = ['mau-dinh-nghia', 'mau-dinh-ly', 'mau-vi-du', 'mau-luu-y', 'mau-sai-lam', 'mau-thuc-chien', 'mau-cong-thuc'];
const CHE_DO = [
  ['sáng', 0],
  ['tối', 1],
] as const;

describe('độ tương phản token màu (AA)', () => {
  for (const [ten, i] of CHE_DO) {
    it(`chữ trên các nền – giao diện ${ten}`, () => {
      for (const c of [...CHU, ...LOAI_HOP])
        for (const n of NEN) expect(tuongPhan(token(c)[i], token(n)[i]), `--${c} trên --${n}`).toBeGreaterThanOrEqual(4.5);
    });

    it(`nhãn và chữ trong hộp nội dung (nền pha 10% màu loại) – giao diện ${ten}`, () => {
      for (const c of LOAI_HOP) {
        const nenHop = tron(token(c)[i], token('nen-hop')[i], 0.1);
        expect(tuongPhan(token(c)[i], nenHop), `--${c} trên nền hộp`).toBeGreaterThanOrEqual(4.5);
        expect(tuongPhan(token('chu')[i], nenHop), `--chu trên nền hộp ${c}`).toBeGreaterThanOrEqual(4.5);
        expect(tuongPhan(token('chu-nhat')[i], nenHop), `--chu-nhat trên nền hộp ${c}`).toBeGreaterThanOrEqual(4.5);
      }
    });

    it(`chữ trên nền màu nhấn (nút chính, ô được chọn) – giao diện ${ten}`, () => {
      expect(tuongPhan(token('tren-chinh')[i], token('chinh')[i])).toBeGreaterThanOrEqual(4.5);
      expect(tuongPhan(token('tren-chinh')[i], token('phu')[i])).toBeGreaterThanOrEqual(4.5);
      expect(tuongPhan(token('tren-chinh')[i], token('tot')[i])).toBeGreaterThanOrEqual(4.5);
      expect(tuongPhan(token('tren-chinh')[i], token('xau')[i])).toBeGreaterThanOrEqual(4.5);
    });

    it(`viền điều khiển, vòng focus, nét phụ ≥ 3:1 – giao diện ${ten}`, () => {
      for (const n of ['nen', 'nen-hop']) {
        expect(tuongPhan(token('vien-dieu-khien')[i], token(n)[i]), `--vien-dieu-khien trên --${n}`).toBeGreaterThanOrEqual(3);
        expect(tuongPhan(token('vong-focus')[i], token(n)[i]), `--vong-focus trên --${n}`).toBeGreaterThanOrEqual(3);
        expect(tuongPhan(token('nhat')[i], token(n)[i]), `--nhat trên --${n}`).toBeGreaterThanOrEqual(3);
      }
    });
  }
});
