/**
 * Trang "Đồ thị kiến thức" và "Thành phần" (mẫu cho người viết) không thuộc bản build công khai:
 * chỉ dựng khi chạy dev, hoặc khi bật lại bằng cờ HIEN_TRANG_AN=1. Viết trước src/lib/trang-an.ts (TDD).
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import trangAn, { TRANG_AN, coBatTrangAn, coHienLienKet, navChinh } from '../../src/lib/trang-an';

const root = join(import.meta.dirname, '../..');
const docFile = (p: string) => readFileSync(join(root, p), 'utf8');

function chayIntegration(command: 'dev' | 'build' | 'preview', env: Record<string, string | undefined> = {}) {
  const injectRoute = vi.fn();
  const updateConfig = vi.fn();
  const tich = trangAn(env);
  (tich.hooks['astro:config:setup'] as (p: unknown) => void)({ command, injectRoute, updateConfig });
  return { routes: injectRoute.mock.calls.map((c) => c[0].pattern), updateConfig };
}

describe('trang ẩn khỏi bản build công khai', () => {
  it('thanh điều hướng mặc định không có Đồ thị kiến thức, Thành phần', () => {
    const nav = navChinh(false);
    expect(nav.map(([, t]) => t)).toEqual(['Lộ trình', 'Luyện đề', 'Tiến độ', 'Ôn tập']);
    expect(nav.some(([p]) => p.includes('do-thi') || p.includes('thanh-phan'))).toBe(false);
  });

  it('bật cờ thì thanh điều hướng có lại hai mục', () => {
    const t = navChinh(true).map(([, t]) => t);
    expect(t).toContain('Đồ thị kiến thức');
    expect(t).toContain('Thành phần');
  });

  it('build công khai không dựng hai trang; dev thì dựng; cờ HIEN_TRANG_AN=1 bật lại', () => {
    expect(chayIntegration('build').routes).toEqual([]);
    expect(chayIntegration('dev').routes.sort()).toEqual(['/lo-trinh/do-thi', '/thanh-phan']);
    expect(chayIntegration('build', { HIEN_TRANG_AN: '1' }).routes.sort()).toEqual(['/lo-trinh/do-thi', '/thanh-phan']);
  });

  it('cờ: dev chỉ dựng trang, liên kết chỉ hiện khi bật cờ', () => {
    expect(coBatTrangAn('build', {})).toBe(false);
    expect(coBatTrangAn('dev', {})).toBe(true);
    expect(coHienLienKet({})).toBe(false);
    expect(coHienLienKet({ HIEN_TRANG_AN: '1' })).toBe(true);
  });

  it('mã trang vẫn còn (chỉ ẩn), nằm ngoài src/pages nên không tự vào bản build', () => {
    for (const t of TRANG_AN) expect(existsSync(join(root, t.entrypoint)), t.entrypoint).toBe(true);
    expect(existsSync(join(root, 'src/pages/lo-trinh/do-thi.astro'))).toBe(false);
    expect(existsSync(join(root, 'src/pages/thanh-phan.astro'))).toBe(false);
  });

  it('không còn liên kết cứng tới hai trang trong khung trang, trang chủ', () => {
    for (const f of ['src/layouts/Base.astro', 'src/pages/index.astro']) {
      expect(docFile(f), f).not.toMatch(/['"`(]lo-trinh\/do-thi\/|['"`(]thanh-phan\//);
    }
  });

  it('đăng ký trong astro.config.mjs', () => {
    expect(docFile('astro.config.mjs')).toMatch(/trangAn\(\)/);
  });
});
