/**
 * Bố cục trình bày bài học (hệ thiết kế: token trong src/styles/global.css, mục "Hệ thiết kế" trong AGENTS.md):
 * đầu bài, hộp nội dung có nhãn loại, thẻ bài tập có số và mức độ, nút lời giải rõ trạng thái,
 * chuyển giao diện sáng/tối, điện thoại. Viết trước khi dựng (TDD).
 */
import { test, expect, type Page } from '@playwright/test';

const FIXTURE_LESSON = 'bai/e2e-mau/chuong-mau/bai-mau/';
const LESSON = 'bai/giai-tich-1/gioi-han/gioi-han-ham-so/';

function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  return errors;
}

const nenTrang = (page: Page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
/** độ sáng tương đối 0..1 của màu rgb(...) */
const doSang = (c: string) => {
  const [r, g, b] = (c.match(/\d+(\.\d+)?/g) ?? []).map(Number);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
};

test.describe('đầu bài và hộp nội dung', () => {
  test('đầu bài: môn và chương, độ khó, thời lượng, lối tới bài trước và bài sau', async ({ page }) => {
    await page.goto(LESSON);
    const dau = page.locator('.dau-bai');
    await expect(dau.getByRole('heading', { level: 1 })).toHaveText('Giới hạn của hàm số');
    await expect(dau.locator('.vun-banh')).toContainText('Giải tích hàm một biến');
    await expect(dau.locator('.do-kho')).toContainText(/Cơ bản|Trung bình|Nâng cao/);
    await expect(dau.locator('.thoi-luong')).toContainText(/\d+ phút/);
    const nav = dau.getByRole('navigation', { name: 'Bài trước và bài sau' });
    await expect(nav.getByRole('link', { name: /Bài sau/ })).toHaveCount(1);
    await expect(nav.getByRole('link', { name: /Bài trước/ })).toHaveCount(1);
  });

  test('hộp nội dung có nhãn loại và tiêu đề tách riêng; ví dụ, bài tập được đánh số', async ({ page }) => {
    await page.goto(FIXTURE_LESSON);
    const dn = page.locator('.hop-dinh-nghia').first();
    await expect(dn.locator('.hop-loai')).toHaveText('Định nghĩa');
    await expect(dn.locator('.hop-tieu-de')).toHaveText('mẫu');
    await expect(page.locator('.hop-vi-du .hop-loai').first()).toHaveText('Ví dụ 1');
    await expect(page.locator('.hop-sai-lam .hop-loai').first()).toHaveText('Sai lầm thường gặp');
    const bt = page.locator('section.bai-tap#bt-2');
    await expect(bt.locator('.so-bai-tap')).toHaveText('2');
    await expect(bt.locator('.muc-do')).toHaveText('Thông hiểu');
    await expect(bt.locator('.muc-do')).toHaveAttribute('data-bac', '2');
  });
});

test.describe('nút lời giải', () => {
  test('rõ trạng thái (aria-expanded), vùng chạm ≥ 44px, focus nhìn thấy, bàn phím bật/tắt được', async ({ page }) => {
    await page.goto(FIXTURE_LESSON);
    const bt = page.locator('section.bai-tap#bt-1');
    const nut = bt.locator('summary');
    await expect(nut).toHaveAttribute('aria-expanded', 'false');
    await expect(nut).toHaveText('Hiện lời giải', { useInnerText: true });
    const hop = (await nut.boundingBox())!;
    expect(hop.height).toBeGreaterThanOrEqual(44);

    await nut.focus();
    await page.keyboard.press('Enter');
    await expect(nut).toHaveAttribute('aria-expanded', 'true');
    await expect(nut).toHaveText('Ẩn lời giải', { useInnerText: true });
    await expect(bt.locator('.than-loi-giai')).toBeVisible();
    // focus nhìn thấy: vòng ≥ 2px khi điều khiển bằng bàn phím
    const vong = await nut.evaluate((e) => parseFloat(getComputedStyle(e).outlineWidth));
    expect(vong).toBeGreaterThanOrEqual(2);

    await page.keyboard.press('Space');
    await expect(nut).toHaveAttribute('aria-expanded', 'false');
    await expect(bt.locator('.than-loi-giai')).toBeHidden();
  });

  test('mở lời giải có chuyển động ngắn; prefers-reduced-motion thì không', async ({ browser }) => {
    for (const [reducedMotion, coChuyenDong] of [['no-preference', true], ['reduce', false]] as const) {
      const ctx = await browser.newContext({ reducedMotion });
      const page = await ctx.newPage();
      await page.goto(FIXTURE_LESSON);
      const d = page.locator('section.bai-tap#bt-1 details.loi-giai');
      const thoiGian = await d.evaluate((e) => {
        const s = getComputedStyle(e, '::details-content');
        return Math.max(...s.transitionDuration.split(',').map((x) => parseFloat(x)));
      });
      if (coChuyenDong) expect(thoiGian).toBeGreaterThan(0);
      else expect(thoiGian).toBe(0);
      await ctx.close();
    }
  });
});

test.describe('giao diện sáng/tối', () => {
  test('mặc định theo hệ thống; chọn Tối/Sáng ghi đè, nhớ sau khi tải lại; chọn lại Hệ thống', async ({ browser }) => {
    const ctx = await browser.newContext({ colorScheme: 'dark' });
    const page = await ctx.newPage();
    const errors = trackErrors(page);
    await page.goto(FIXTURE_LESSON);
    const nhom = page.getByRole('group', { name: 'Giao diện' });
    await expect(nhom).toBeVisible();
    await expect(nhom.getByRole('button', { name: 'Theo hệ thống' })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('html')).not.toHaveAttribute('data-theme');
    expect(doSang(await nenTrang(page))).toBeLessThan(0.2);

    await nhom.getByRole('button', { name: 'Sáng' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(nhom.getByRole('button', { name: 'Sáng' })).toHaveAttribute('aria-pressed', 'true');
    await expect(nhom.getByRole('button', { name: 'Theo hệ thống' })).toHaveAttribute('aria-pressed', 'false');
    expect(doSang(await nenTrang(page))).toBeGreaterThan(0.8);

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(page.getByRole('group', { name: 'Giao diện' }).getByRole('button', { name: 'Sáng' })).toHaveAttribute('aria-pressed', 'true');

    await page.getByRole('group', { name: 'Giao diện' }).getByRole('button', { name: 'Theo hệ thống' }).click();
    await expect(page.locator('html')).not.toHaveAttribute('data-theme');
    expect(doSang(await nenTrang(page))).toBeLessThan(0.2);
    expect(errors).toEqual([]);
    await ctx.close();
  });

  test('áp dụng trước khi vẽ: script đầu tiên trong <head>, chạy đồng bộ, trước CSS', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('math-giao-dien', 'toi'));
    await page.goto(FIXTURE_LESSON);
    const thuTu = await page.evaluate(() => {
      const head = [...document.head.children];
      const s = head.findIndex((e) => e.tagName === 'SCRIPT' && !e.hasAttribute('src') && !e.hasAttribute('type') && /math-giao-dien/.test(e.textContent ?? ''));
      const css = head.findIndex((e) => e.matches('link[rel=stylesheet], style'));
      return { s, css };
    });
    expect(thuTu.s).toBeGreaterThanOrEqual(0);
    expect(thuTu.css === -1 || thuTu.s < thuTu.css).toBe(true);
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    expect(doSang(await nenTrang(page))).toBeLessThan(0.2);
  });

  test('localStorage bị chặn: trang vẫn chạy, nút vẫn đổi giao diện', async ({ page }) => {
    const errors = trackErrors(page);
    await page.addInitScript(() => {
      const chan = () => {
        throw new DOMException('bị chặn', 'SecurityError');
      };
      Object.defineProperty(window, 'localStorage', { get: chan, configurable: true });
    });
    await page.goto(FIXTURE_LESSON);
    await page.getByRole('group', { name: 'Giao diện' }).getByRole('button', { name: 'Tối' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    expect(errors.filter((e) => !/bị chặn/.test(e))).toEqual([]);
  });
});

test.describe('điện thoại 390px', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('không cuộn ngang; thẻ bài tập vừa màn hình; vùng chạm nút lời giải và nút giao diện ≥ 44px', async ({ page }) => {
    const errors = trackErrors(page);
    for (const path of [FIXTURE_LESSON, LESSON]) {
      await page.goto(path);
      const tran = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(tran, path).toBeLessThanOrEqual(0);
    }
    await page.goto(FIXTURE_LESSON);
    const the = (await page.locator('section.bai-tap#bt-1').boundingBox())!;
    expect(the.x).toBeGreaterThanOrEqual(0);
    expect(the.x + the.width).toBeLessThanOrEqual(390);
    expect((await page.locator('section.bai-tap#bt-1 summary').boundingBox())!.height).toBeGreaterThanOrEqual(44);
    for (const nut of await page.getByRole('group', { name: 'Giao diện' }).getByRole('button').all()) {
      const h = (await nut.boundingBox())!;
      expect(Math.min(h.width, h.height)).toBeGreaterThanOrEqual(44);
    }
    expect(errors).toEqual([]);
  });
});
