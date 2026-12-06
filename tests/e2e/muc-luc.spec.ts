/**
 * Thanh mục lục bài học (src/components/bai-hoc/MucLuc.astro). Dùng bài fixture (môn e2e-mau, NOI_DUNG_THU=1).
 * Viết trước khi dựng thanh (TDD).
 */
import { test, expect, type Page } from '@playwright/test';

const BAI = 'bai/e2e-mau/chuong-mau/bai-mau/';
const KHOA = 'e2e-mau/chuong-mau/bai-mau';
const NHAN = ['Trực giác', 'Minh hoạ tương tác', 'Định nghĩa', 'Mục con có công thức', 'Ví dụ', 'Bài tập', 'Thực chiến', 'Sai lầm thường gặp', 'Nguồn tham khảo'];

const mucLuc = (page: Page) => page.getByRole('navigation', { name: 'Mục lục bài học' });
const lien = (page: Page, ten: string) => mucLuc(page).locator('a', { hasText: ten }).first();

function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  return errors;
}

/** Mép dưới của các thanh dính ở đỉnh: đầu trang (nếu dính), và thanh mục lục gọn trên điện thoại (thanh thấp sát đỉnh). */
async function dayThanhDinh(page: Page) {
  return page.evaluate(() =>
    Math.max(
      ...[...document.querySelectorAll('.dau-trang, .muc-luc')].map((e) => {
        const r = e.getBoundingClientRect();
        const dinh = e.classList.contains('dau-trang') ? getComputedStyle(e).position === 'sticky' : r.height < 80;
        return dinh && r.top < 200 ? r.bottom : 0;
      }),
    ),
  );
}

/** Cuộn sao cho đầu mục nằm ngay dưới các thanh dính (theo scroll-padding của trang). */
async function cuonToi(page: Page, id: string) {
  await page.evaluate((id) => document.getElementById(id)!.scrollIntoView({ block: 'start', behavior: 'instant' }), id);
}

test.describe('máy tính để bàn (1280px)', () => {
  test('thanh dính ở lề liệt kê đúng các mục của bài theo thứ tự, mục cấp 3 có công thức', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto(BAI);
    const nav = mucLuc(page);
    await expect(nav).toBeVisible();
    await expect(nav.locator('a')).toHaveText(NHAN.map((t) => new RegExp(t)));
    await expect(nav.locator('a[href="#muc-con-co-cong-thuc-a-1"] .katex')).toHaveCount(1);
    // số ví dụ, bài tập, câu Thực chiến
    await expect(lien(page, 'Ví dụ').locator('.dem')).toHaveText('1');
    await expect(lien(page, 'Bài tập').locator('.dem')).toHaveText('3');
    await expect(lien(page, 'Thực chiến').locator('.dem')).toHaveText('3');
    // thanh nằm bên lề nội dung, vẫn thấy khi cuộn xuống cuối
    const navBox = (await nav.boundingBox())!;
    const artBox = (await page.locator('article').boundingBox())!;
    expect(navBox.x).toBeGreaterThanOrEqual(artBox.x + artBox.width);
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(nav).toBeInViewport();
    expect(errors).toEqual([]);
  });

  test('bấm đầu mục thì nhảy tới đúng chỗ, không bị đầu trang che; id neo ổn định', async ({ page }) => {
    await page.goto(BAI);
    await lien(page, 'Bài tập').click();
    await expect(page).toHaveURL(/#bai-tap$/);
    await expect(async () => {
      const top = (await page.locator('#bai-tap').boundingBox())!.y;
      const day = await dayThanhDinh(page);
      expect(top).toBeGreaterThanOrEqual(day);
      expect(top).toBeLessThan(day + 60);
    }).toPass();
    await expect(lien(page, 'Bài tập')).toHaveAttribute('aria-current', 'location');
  });

  test('liên kết sâu tới một mục mở đúng chỗ', async ({ page }) => {
    await page.goto(`${BAI}#sai-lam-thuong-gap`);
    await expect(page.locator('h2#sai-lam-thuong-gap')).toBeInViewport();
    await page.goto(`${BAI}#nguon-tham-khao`);
    await expect(page.locator('h2#nguon-tham-khao')).toBeInViewport();
    // mở liên kết sâu: nhảy thẳng tới mục (không cuộn mượt cả trang), đầu mục ngay dưới đầu trang
    await page.goto('about:blank');
    await page.goto(`${BAI}#bai-tap`);
    await page.waitForTimeout(150);
    const top = (await page.locator('#bai-tap').boundingBox())!.y;
    expect(top).toBeGreaterThanOrEqual(await dayThanhDinh(page));
    expect(top).toBeLessThan((await dayThanhDinh(page)) + 60);
  });

  test('tô sáng đổi theo vị trí cuộn', async ({ page }) => {
    await page.goto(BAI);
    await cuonToi(page, 'vi-du');
    await expect(lien(page, 'Ví dụ')).toHaveAttribute('aria-current', 'location');
    await expect(mucLuc(page).locator('a[aria-current]')).toHaveCount(1);
    await cuonToi(page, 'bai-tap');
    await expect(lien(page, 'Bài tập')).toHaveAttribute('aria-current', 'location');
    await expect(lien(page, 'Ví dụ')).not.toHaveAttribute('aria-current', 'location');
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(mucLuc(page).locator('a[aria-current]')).toHaveCount(0);
  });

  test('điều khiển bằng bàn phím: Tab tới đầu mục, Enter để nhảy', async ({ page }) => {
    await page.goto(BAI);
    const a = lien(page, 'Sai lầm thường gặp');
    await a.focus();
    await expect(a).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#sai-lam-thuong-gap$/);
  });

  test('dấu đã làm bài tập đọc từ tiến độ; localStorage hỏng không gây lỗi', async ({ page }) => {
    const state = {
      version: 2,
      lessons: {},
      exercises: {
        [`${KHOA}#bt-1`]: { attempts: 1, solved: true, lastResult: 'dung', updatedAt: 1 },
        [`${KHOA}#bt-2`]: { attempts: 1, solved: false, lastResult: 'sai', updatedAt: 1 },
        'de-thi:e2e-mau/tc-0001': { attempts: 1, solved: true, lastResult: 'dung', updatedAt: 1 },
        'de-thi:e2e-mau/tc-0002': { attempts: 1, solved: true, lastResult: 'dung', updatedAt: 1 },
        'de-thi:e2e-mau/tc-0003': { attempts: 1, solved: true, lastResult: 'dung', updatedAt: 1 },
      },
      reviews: {},
    };
    await page.addInitScript((s) => localStorage.setItem('math-tien-do', s), JSON.stringify(state));
    await page.goto(BAI);
    await expect(lien(page, 'Bài tập').locator('.dem')).toHaveText('1/3');
    await expect(lien(page, 'Bài tập')).toHaveAttribute('aria-label', /đã làm 1 trên 3/);
    await expect(lien(page, 'Thực chiến').locator('.dem')).toHaveText('3/3');
    await expect(lien(page, 'Thực chiến').locator('.dem')).toHaveClass(/xong/);

    const p2 = await page.context().newPage();
    const errors = trackErrors(p2);
    await p2.addInitScript(() => localStorage.setItem('math-tien-do', '{hỏng'));
    await p2.goto(BAI);
    await expect(lien(p2, 'Bài tập').locator('.dem')).toHaveText('3');
    await cuonToi(p2, 'vi-du');
    await expect(lien(p2, 'Ví dụ')).toHaveAttribute('aria-current', 'location');
    expect(errors).toEqual([]);
  });

  test('tôn trọng prefers-reduced-motion: không cuộn mượt', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(BAI);
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe('auto');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe('smooth');
  });

  test('bài chưa viết không có thanh mục lục', async ({ page }) => {
    await page.goto('bai/e2e-mau/chuong-mau/bai-chua-viet/');
    await expect(mucLuc(page)).toHaveCount(0);
  });
});

test.describe('điện thoại (390px)', () => {
  test.use({ viewport: { width: 390, height: 800 } });

  test('thanh gọn dính dưới đầu trang, nút mở danh sách, nhảy đúng chỗ rồi tự đóng, không cuộn ngang', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto(BAI);
    const nav = mucLuc(page);
    const nut = nav.getByRole('button', { name: /Mục lục/ });
    await expect(nut).toBeVisible();
    await expect(nut).toHaveAttribute('aria-expanded', 'false');
    await expect(lien(page, 'Bài tập')).toBeHidden();
    // thanh thấp, không chiếm chỗ nội dung
    expect((await nav.boundingBox())!.height).toBeLessThanOrEqual(48);

    await nut.click();
    await expect(nut).toHaveAttribute('aria-expanded', 'true');
    await expect(lien(page, 'Bài tập')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    await lien(page, 'Bài tập').click();
    await expect(page).toHaveURL(/#bai-tap$/);
    await expect(nut).toHaveAttribute('aria-expanded', 'false');
    await expect(async () => {
      const top = (await page.locator('#bai-tap').boundingBox())!.y;
      expect(top).toBeGreaterThanOrEqual(await dayThanhDinh(page));
      expect(top).toBeLessThan((await dayThanhDinh(page)) + 60);
    }).toPass();
    // khi đọc, phần dính ở đỉnh chỉ còn thanh mục lục gọn (đầu trang nhiều dòng cuộn đi theo trang)
    expect(await dayThanhDinh(page)).toBeLessThanOrEqual(56);
    // nút hiện tên mục đang đọc
    await expect(nut).toContainText('Bài tập');
    await expect(nav).toBeInViewport();

    // Esc đóng danh sách và trả tiêu điểm về nút
    await nut.click();
    await page.keyboard.press('Escape');
    await expect(nut).toHaveAttribute('aria-expanded', 'false');
    await expect(nut).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    expect(errors).toEqual([]);
  });

  test('tô sáng đổi theo cuộn trên điện thoại', async ({ page }) => {
    await page.goto(BAI);
    await cuonToi(page, 'dinh-nghia');
    await expect(mucLuc(page).getByRole('button', { name: /Mục lục/ })).toContainText('Định nghĩa');
    await cuonToi(page, 'thuc-chien');
    await expect(mucLuc(page).getByRole('button', { name: /Mục lục/ })).toContainText('Thực chiến');
  });
});
