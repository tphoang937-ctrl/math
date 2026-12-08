/**
 * Lỗi build: Astro chỉ đưa `clientEntrypoint` dạng chuỗi vào bản build trình duyệt
 * (static-build getClientInput lọc typeof === 'string'); truyền URL thì build báo
 * "Cannot find the built path for file:///…/trinh-duyet.ts". Đầu renderer phải là chuỗi
 * đường dẫn file tồn tại.
 */
import { existsSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import preactIsland from '../../src/lib/island/tich-hop';

function renderer(command: 'dev' | 'build') {
  const addRenderer = vi.fn();
  const setup = preactIsland().hooks['astro:config:setup'] as (p: unknown) => void;
  setup({ command, addRenderer, updateConfig: vi.fn(), injectScript: vi.fn(), config: {}, logger: {} });
  return addRenderer.mock.calls[0]![0];
}

describe('tích hợp Preact của trang', () => {
  for (const command of ['build', 'dev'] as const) {
    it(`${command}: đầu renderer là chuỗi đường dẫn tới file của src/lib/island`, () => {
      const r = renderer(command);
      for (const k of ['serverEntrypoint', 'clientEntrypoint']) {
        expect(typeof r[k], k).toBe('string');
        expect(existsSync(r[k]), r[k]).toBe(true);
      }
      expect(r.serverEntrypoint).toMatch(/src[\\/]lib[\\/]island[\\/]may-chu\.ts$/);
      expect(r.clientEntrypoint).toMatch(command === 'dev' ? /trinh-duyet-dev\.ts$/ : /trinh-duyet\.ts$/);
    });
  }
});
