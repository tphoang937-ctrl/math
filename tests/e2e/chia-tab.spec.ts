/**
 * Chia mục dài thành tab (src/lib/rehype-chia-tab.ts, src/lib/tab.ts) trên dữ liệu fixture:
 * bài "bai-tab" (Định nghĩa 3 mục con, Ví dụ 3, Bài tập 4 bài 3 mức, Thực chiến 3 câu gắn ở bài mẫu).
 * Viết trước khi bật tab trên trang (TDD).
 */
import { test, expect, type Page } from '@playwright/test';

const BAI_TAB = 'bai/e2e-mau/chuong-mau/bai-tab/';
const BAI_MAU = 'bai/e2e-mau/chuong-mau/bai-mau/';

function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  return errors;
}
const khung = (page: Page, muc: string) => page.locator(`.chia-tab[data-chia-tab="${muc}"]`);

test('Bài tập chia theo mức độ: chuẩn tablist, chỉ một ô hiện, bàn phím mũi tên/Home/End, focus nhìn thấy', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto(BAI_TAB);
  const k = khung(page, 'bai-tap');
  const ds = k.getByRole('tablist', { name: 'Bài tập theo mức độ' });
  await expect(ds.getByRole('tab')).toHaveText([/Nhận biết\s*2/, /Thông hiểu\s*1/, /Vận dụng\s*1/]);
  await expect(ds.getByRole('tab', { name: /Nhận biết/ })).toHaveAttribute('aria-selected', 'true');
  await expect(k.getByRole('tabpanel')).toHaveCount(1); // ô ẩn không có trong cây truy cập
  await expect(page.locator('#bt-1')).toBeVisible();
  await expect(page.locator('#bt-3')).toBeHidden();

  await ds.getByRole('tab', { name: /Nhận biết/ }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(ds.getByRole('tab', { name: /Thông hiểu/ })).toBeFocused();
  await expect(ds.getByRole('tab', { name: /Thông hiểu/ })).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#bt-3')).toBeVisible();
  await expect(page.locator('#bt-1')).toBeHidden();
  const vong = await ds.getByRole('tab', { name: /Thông hiểu/ }).evaluate((e) => parseFloat(getComputedStyle(e).outlineWidth));
  expect(vong).toBeGreaterThanOrEqual(2);
  await page.keyboard.press('End');
  await expect(ds.getByRole('tab', { name: /Vận dụng/ })).toBeFocused();
  await page.keyboard.press('Home');
  await expect(ds.getByRole('tab', { name: /Nhận biết/ })).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(ds.getByRole('tab', { name: /Vận dụng/ })).toHaveAttribute('aria-selected', 'true');
  expect(errors).toEqual([]);
});

test('Ví dụ, Định nghĩa (mục con ###), Thực chiến cũng chia tab; mục ít phần tử thì không', async ({ page }) => {
  await page.goto(BAI_TAB);
  await expect(khung(page, 'vi-du').getByRole('tab')).toHaveText(['Ví dụ 1', 'Ví dụ 2', 'Ví dụ 3']);
  await expect(khung(page, 'dinh-nghia').getByRole('tab')).toHaveText(['Phần một', /Phần hai có công thức/, 'Phần ba']);
  // đoạn mở đầu mục đứng ngoài tab, luôn hiện
  await expect(page.getByText('Mở đầu mục định nghĩa.')).toBeVisible();
  await page.goto(BAI_MAU);
  await expect(khung(page, 'thuc-chien').getByRole('tab')).toHaveText(['Câu 1', 'Câu 2', 'Câu 3']);
  await expect(khung(page, 'vi-du')).toHaveCount(0); // chỉ 1 ví dụ
});

test('nút "Tiếp" cuối ô sang tab sau; "Hiện tất cả" hiện mọi ô rồi trở về chế độ tab', async ({ page }) => {
  await page.goto(BAI_TAB);
  const k = khung(page, 'vi-du');
  await k.getByRole('button', { name: 'Tiếp: Ví dụ 2' }).click();
  await expect(k.getByRole('tab', { name: 'Ví dụ 2' })).toHaveAttribute('aria-selected', 'true');
  await expect(k.getByRole('tab', { name: 'Ví dụ 2' })).toBeFocused();
  const tatCa = k.getByRole('button', { name: 'Hiện tất cả' });
  await tatCa.click();
  await expect(tatCa).toHaveAttribute('aria-pressed', 'true');
  await expect(k.locator('.hop-vi-du')).toHaveCount(3);
  for (const h of await k.locator('.hop-vi-du').all()) await expect(h).toBeVisible();
  await k.getByRole('tab', { name: 'Ví dụ 3' }).click();
  await expect(tatCa).toHaveAttribute('aria-pressed', 'false');
  await expect(k.locator('.hop-vi-du').nth(0)).toBeHidden();
});

test('neo sâu tới phần tử trong tab đang ẩn: mở đúng tab rồi cuộn tới; id neo không đổi', async ({ page }) => {
  await page.goto(`${BAI_TAB}#bt-4`);
  await expect(khung(page, 'bai-tap').getByRole('tab', { name: /Vận dụng/ })).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#bt-4')).toBeInViewport();
  await page.goto(`${BAI_TAB}#phan-ba`);
  // đầu mục ### trùng nhãn tab chỉ ẩn khỏi mắt: kiểm ô chứa nó hiện và nằm trong khung nhìn
  await expect(page.locator('.o-tab:has(#phan-ba)')).toBeVisible();
  await expect(page.locator('.o-tab:has(#phan-ba)')).toBeInViewport();
});

test('bấm mục trong thanh mục lục tới mục con nằm trong tab ẩn: chọn tab, đầu mục hiện ngay dưới đầu trang', async ({ page }) => {
  await page.goto(BAI_TAB);
  await expect(page.locator('.o-tab:has(#phan-hai-co-cong-thuc-a-1)')).toBeHidden();
  await page.locator('[data-muc-luc] a[data-muc="phan-hai-co-cong-thuc-a-1"]').click();
  await expect(page.locator('.o-tab:has(#phan-hai-co-cong-thuc-a-1)')).toBeVisible();
  await expect(page.locator('.o-tab:has(#phan-hai-co-cong-thuc-a-1)')).toBeInViewport();
  const top = await page.locator('.o-tab:has(#phan-hai-co-cong-thuc-a-1)').evaluate((e) => e.getBoundingClientRect().top);
  expect(top).toBeLessThan(250); // ngay dưới đầu trang, không bị che
  expect(top).toBeGreaterThan(0);
  await expect(page).toHaveURL(/#phan-hai-co-cong-thuc-a-1$/);
});

test('chuyển tab không mất trạng thái: lời giải đang mở, đáp số đã chấm, đếm bài đã làm trên thanh mục lục', async ({ page }) => {
  await page.goto(BAI_TAB);
  const k = khung(page, 'bai-tap');
  const bt1 = page.locator('#bt-1');
  await bt1.scrollIntoViewIfNeeded();
  // chờ ô đáp số hydrate (đảo tự đánh giá trong lời giải đang đóng thì chưa)
  await expect(bt1.locator('astro-island:not([ssr]) .dap-so input')).toBeVisible();
  await bt1.locator('input').fill('2');
  await bt1.getByRole('button', { name: 'Kiểm tra' }).click();
  await expect(bt1.getByRole('status')).toContainText('Chính xác');
  await page.locator('#bt-2 summary').click();
  await expect(page.locator('#bt-2 summary')).toHaveAttribute('aria-expanded', 'true');

  await k.getByRole('tab', { name: /Thông hiểu/ }).click();
  await k.getByRole('tab', { name: /Nhận biết/ }).click();
  await expect(page.locator('#bt-2 summary')).toHaveAttribute('aria-expanded', 'true');
  await expect(bt1.getByRole('status')).toContainText('Chính xác');
  await expect(bt1.locator('input')).toHaveValue('2');
  await expect(page.locator('[data-muc-luc] a[data-muc="bai-tap"] .dem')).toHaveText('1/4');
});

test('nhớ tab đang chọn theo bài khi tải lại', async ({ page }) => {
  await page.goto(BAI_TAB);
  await khung(page, 'bai-tap').getByRole('tab', { name: /Vận dụng/ }).click();
  await page.reload();
  await expect(khung(page, 'bai-tap').getByRole('tab', { name: /Vận dụng/ })).toHaveAttribute('aria-selected', 'true');
  // bài khác không bị ảnh hưởng
  await page.goto(BAI_MAU);
  await expect(khung(page, 'bai-tap').getByRole('tab').first()).toHaveAttribute('aria-selected', 'true');
});

test('không có JavaScript: không có thanh tab, mọi phần tử hiện đầy đủ', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto(BAI_TAB);
  await expect(page.locator('.thanh-tab').first()).toBeHidden();
  for (const id of ['#bt-1', '#bt-2', '#bt-3', '#bt-4', '#phan-mot', '#phan-ba']) await expect(page.locator(id)).toBeVisible();
  await expect(page.locator('.hop-vi-du')).toHaveCount(3);
  for (const h of await page.locator('.hop-vi-du').all()) await expect(h).toBeVisible();
  await ctx.close();
});

test('khi in: mọi ô hiện, không in thanh tab', async ({ page }) => {
  await page.goto(BAI_TAB);
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('#bt-4')).toBeVisible();
  await expect(page.locator('.thanh-tab').first()).toBeHidden();
});

test.describe('điện thoại 390px', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('thanh tab cuộn ngang trong khung của nó, trang không cuộn ngang, tab cao ≥ 44px, chạm chọn được', async ({ page }) => {
    await page.goto(BAI_MAU);
    const tran = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(tran).toBeLessThanOrEqual(0);
    const ds = khung(page, 'bai-tap').getByRole('tablist');
    const hop = (await ds.boundingBox())!;
    expect(hop.x + hop.width).toBeLessThanOrEqual(390);
    for (const t of await ds.getByRole('tab').all()) expect((await t.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await ds.getByRole('tab').nth(2).tap();
    await expect(ds.getByRole('tab').nth(2)).toHaveAttribute('aria-selected', 'true');
    await page.goto(BAI_TAB);
    const tran2 = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(tran2).toBeLessThanOrEqual(0);
  });
});
