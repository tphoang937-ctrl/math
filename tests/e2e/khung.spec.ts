/**
 * Kiểm tra đầu-cuối trên bản build (npm run build trước). Viết trước khi dựng trang (TDD).
 */
import { test, expect, type Page } from '@playwright/test';

const LESSON = 'bai/giai-tich-1/gioi-han/gioi-han-ham-so/';
const SAMPLES = [
  LESSON,
  'bai/giai-tich-1/day-so/gioi-han-day-so/',
  'bai/giai-tich-1/dao-ham/khai-niem-dao-ham/',
  'bai/giai-tich-1/tich-phan/tich-phan-xac-dinh/',
  'bai/dai-so-tuyen-tinh/anh-xa-tuyen-tinh/bien-doi-tuyen-tinh-2d/',
  'bai/xac-suat/bien-ngau-nhien-roi-rac/phan-phoi-nhi-thuc/',
];

/** Chờ đảo Preact (astro-island) trong vùng chứa được hydrate xong (mất thuộc tính ssr). */
async function hydrated(scope: ReturnType<Page['locator']>) {
  await scope.scrollIntoViewIfNeeded();
  await expect(scope.locator('astro-island[ssr]')).toHaveCount(0);
}

function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  return errors;
}

test('trang tổng quan lộ trình liệt kê các môn và đồ thị môn', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Lộ trình');
  await expect(page.locator('[data-mon-card]')).toHaveCount(11);
  await expect(page.locator('svg.do-thi-phu-thuoc')).toBeVisible();
  await page.getByRole('link', { name: 'Giải tích hàm một biến' }).first().click();
  await expect(page).toHaveURL(/mon\/giai-tich-1\/$/);
});

test('trang môn có chương, bài và đồ thị phụ thuộc bấm được', async ({ page }) => {
  await page.goto('mon/giai-tich-1/');
  await expect(page.getByRole('heading', { level: 2, name: /Giới hạn và liên tục/ })).toBeVisible();
  const node = page.locator('svg.do-thi-phu-thuoc a[data-lesson-id="giai-tich-1/gioi-han/gioi-han-ham-so"]');
  await expect(node).toHaveCount(1);
  await node.click();
  await expect(page).toHaveURL(new RegExp(LESSON));
});

test('đồ thị đầy đủ hiển thị mọi bài', async ({ page }) => {
  await page.goto('lo-trinh/do-thi/');
  expect(await page.locator('svg.do-thi-phu-thuoc a[data-lesson-id]').count()).toBeGreaterThan(100);
});

for (const path of SAMPLES) {
  test(`bài mẫu ${path} đủ mục, minh hoạ chạy, không lỗi`, async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto(path);
    const h2 = await page.locator('article h2').allTextContents();
    expect(h2).toEqual([
      'Trực giác',
      'Minh hoạ tương tác',
      'Định nghĩa',
      'Ví dụ',
      'Bài tập',
      'Thực chiến',
      'Sai lầm thường gặp',
      'Nguồn tham khảo',
    ]);
    const demo = page.locator('.tt-demo').first();
    await demo.scrollIntoViewIfNeeded();
    await expect(demo.locator('svg.tt-plot')).toBeVisible();
    await expect(page.locator('.katex').first()).toBeVisible();
    // lời giải ẩn mặc định
    const sols = page.locator('.bai-tap details.loi-giai');
    expect(await sols.count()).toBeGreaterThanOrEqual(3);
    for (const d of await sols.all()) expect(await d.getAttribute('open')).toBeNull();
    expect(errors).toEqual([]);
  });
}

test('giới hạn hàm số: kéo điểm bằng bàn phím làm đổi f(x); ε–δ gợi ý δ thì đạt', async ({ page }) => {
  await page.goto(LESSON);
  const demo = page.locator('[data-thanh-phan="GioiHanHamSo"]').first();
  await hydrated(demo);
  const row = demo.locator('tr', { hasText: 'Bên phải' });
  const before = await row.textContent();
  const pt = demo.getByRole('slider', { name: 'Điểm x bên phải a' });
  await pt.focus();
  for (let i = 0; i < 5; i++) await page.keyboard.press('Shift+ArrowLeft');
  await expect(row).not.toHaveText(before!);

  const ed = page.locator('[data-thanh-phan="EpsilonDelta"]').first();
  await hydrated(ed);
  await ed.getByRole('button', { name: 'Gợi ý δ' }).click();
  await expect(ed.getByText(/đạt yêu cầu/)).toBeVisible();
});

test('bài tập: bật/tắt lời giải, chấm đáp số, ghi tiến độ, đánh dấu đã học', async ({ page }) => {
  await page.goto(LESSON);
  const ex = page.locator('.bai-tap').first();
  await expect(ex.locator('.muc-do')).toHaveText('Nhận biết');
  await ex.getByText('Hiện lời giải').click();
  await expect(ex.locator('.than-loi-giai')).toBeVisible();
  await ex.getByText('Ẩn lời giải').click();
  await expect(ex.locator('.than-loi-giai')).toBeHidden();

  const auto = page.locator('.bai-tap:has([data-cham-tu-dong] input)').first();
  await hydrated(auto);
  await auto.locator('input').fill('999');
  await auto.getByRole('button', { name: 'Kiểm tra' }).click();
  await expect(auto.getByRole('status')).toContainText('Chưa đúng');

  await page.getByRole('button', { name: 'Đánh dấu đã học' }).click();
  await expect(page.getByRole('button', { name: /Đã học xong/ })).toBeVisible();
  await page.goto('tien-do/');
  await expect(page.locator('[data-tien-do-bai="giai-tich-1/gioi-han/gioi-han-ham-so"]')).toContainText('Đã học');
});

test('mục Thực chiến hiển thị câu thi có nhãn nguồn và lời giải tự soạn', async ({ page }) => {
  await page.goto(LESSON);
  const q = page.locator('.thuc-chien .cau-thi').first();
  await expect(q).toBeVisible();
  await expect(q.locator('.nhan-bai-tap')).toContainText(/Cuối kỳ|Giữa kỳ/);
  await expect(q.locator('.giu-cho')).toHaveText('GIỮ CHỖ');
  await q.getByText('Hiện lời giải').click();
  await expect(q.getByText(/Lời giải tự soạn/)).toBeVisible();
});

test('trang đề thi: danh sách đề, xem trọn đề với đồng hồ', async ({ page }) => {
  await page.goto('de-thi/giai-tich-1/');
  await page.locator('a[data-de-thi]').first().click();
  await expect(page.getByRole('timer')).toBeVisible();
  expect(await page.locator('.cau-thi').count()).toBeGreaterThanOrEqual(2);
  await page.getByRole('button', { name: 'Bắt đầu làm bài' }).click();
  await expect(page.getByRole('button', { name: 'Tạm dừng' })).toBeVisible();
});

test('bài chưa viết hiển thị trang khung', async ({ page }) => {
  await page.goto('bai/giai-tich-1/chuoi/chuoi-so/');
  await expect(page.getByText(/chưa có nội dung/i).first()).toBeVisible();
});

test('đại số tuyến tính: sửa ma trận làm đổi định thức', async ({ page }) => {
  await page.goto('bai/dai-so-tuyen-tinh/anh-xa-tuyen-tinh/bien-doi-tuyen-tinh-2d/');
  const demo = page.locator('[data-thanh-phan="BienDoiTuyenTinh"]').first();
  await hydrated(demo);
  await demo.getByLabel('Ma trận mẫu').selectOption('co-gian');
  await expect(demo.locator('tr', { hasText: 'det A' })).toContainText('1 – diện tích nhân với 1');
  await demo.getByLabel('a₁₁').fill('3');
  await expect(demo.locator('tr', { hasText: 'det A' })).toContainText('1,5');
});

test('trang thành phần và ôn tập tồn tại', async ({ page }) => {
  await page.goto('thanh-phan/');
  expect(await page.locator('.tt-demo').count()).toBeGreaterThanOrEqual(7);
  await page.goto('on-tap/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Ôn tập');
});
