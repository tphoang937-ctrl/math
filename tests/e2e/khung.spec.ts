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
  expect(await page.locator('[data-mon-card]').count()).toBeGreaterThanOrEqual(11);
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

test('bản build công khai không có trang Đồ thị kiến thức và Thành phần, không liên kết tới chúng', async ({ page }) => {
  await page.goto('./');
  const nav = page.getByRole('navigation', { name: 'Điều hướng chính' });
  await expect(nav.getByRole('link', { name: 'Lộ trình' })).toBeVisible();
  await expect(nav.getByRole('link', { name: 'Đồ thị kiến thức' })).toHaveCount(0);
  await expect(nav.getByRole('link', { name: 'Thành phần' })).toHaveCount(0);
  await expect(page.locator('a[href*="lo-trinh/do-thi"], a[href*="thanh-phan"]')).toHaveCount(0);
  for (const url of ['lo-trinh/do-thi/', 'thanh-phan/']) {
    const res = await page.goto(url);
    expect(res?.status(), url).toBe(404);
  }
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

// Thực chiến và bộ luyện dùng dữ liệu fixture riêng của test (tests/fixtures/noi-dung, môn e2e-mau),
// không phụ thuộc nội dung thật. Fixture chỉ có trong bản build e2e (NOI_DUNG_THU=1, xem playwright.config.ts).
const FIXTURE_LESSON = 'bai/e2e-mau/chuong-mau/bai-mau/';
/** Thông tin đề không được hiển thị ở đâu (quyết định của chủ dự án). */
const THONG_TIN_DE = /Cuối kỳ|Giữa kỳ|HK\d|20\d\d-20\d\d|đề 0\d|Nguồn:|fixture\)\.pdf/;

test('mục Thực chiến: chỉ mác Thực chiến, mức độ, lời giải tự soạn; xếp dễ tới khó; không lộ thông tin đề', async ({ page }) => {
  await page.goto(FIXTURE_LESSON);
  const qs = page.locator('.thuc-chien .cau-thi');
  await expect(qs).toHaveCount(3);
  await expect(qs.locator('.nhan-bai-tap')).toHaveText(['Thực chiến', 'Thực chiến', 'Thực chiến']);
  await expect(qs.locator('.muc-do')).toHaveText(['Nhận biết', 'Thông hiểu', 'Vận dụng']);
  await expect(qs.nth(0).locator('.giu-cho')).toHaveCount(0);
  await expect(qs.nth(1).locator('.giu-cho')).toHaveText('GIỮ CHỖ');
  const q = qs.first();
  await q.getByText('Hiện lời giải').click();
  await expect(q.getByText(/Lời giải tự soạn/)).toBeVisible();
  expect(await page.locator('.thuc-chien').innerText()).not.toMatch(THONG_TIN_DE);
  // điều kiện làm bài của bộ (bảng giá trị cho sẵn, tài liệu…) hiện cùng câu thuộc bộ đó
  await expect(qs.nth(0).locator('.dieu-kien')).toContainText('Không sử dụng tài liệu.');
  await expect(qs.nth(0).locator('.dieu-kien')).toContainText('Cho φ(1,96) = 0,475.');
  await expect(qs.nth(2).locator('.dieu-kien')).toHaveCount(0);
});

test('luyện đề: bộ luyện ẩn danh theo số thứ tự, đồng hồ đếm ngược theo thời gian của bộ', async ({ page }) => {
  await page.goto('de-thi/e2e-mau/');
  await expect(page.locator('a[data-de-thi]')).toHaveText(['Bộ luyện 1', 'Bộ luyện 2']);
  expect(await page.locator('main').innerText()).not.toMatch(THONG_TIN_DE);
  await page.locator('a[data-de-thi]', { hasText: 'Bộ luyện 1' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Bộ luyện 1 – Môn mẫu e2e');
  await expect(page.getByRole('timer')).toHaveText('90:00');
  await expect(page.locator('.cau-thi .nhan-bai-tap')).toHaveText(['Câu 1', 'Câu 2']);
  // trên trang bộ, điều kiện làm bài ghi một lần ở đầu, không lặp lại ở từng câu
  await expect(page.locator('.dieu-kien')).toHaveCount(1);
  await expect(page.locator('.dieu-kien')).toContainText('Không sử dụng tài liệu.');
  expect(await page.locator('main').innerText()).not.toMatch(THONG_TIN_DE);
  await page.getByRole('button', { name: 'Bắt đầu làm bài' }).click();
  await expect(page.getByRole('button', { name: 'Tạm dừng' })).toBeVisible();
});

test('bộ luyện không có thời gian: đồng hồ đếm xuôi, tự đặt được số phút', async ({ page }) => {
  await page.goto('de-thi/e2e-mau/bo-002/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Bộ luyện 2 – Môn mẫu e2e');
  await expect(page.locator('body')).not.toContainText('undefined');
  const timer = page.getByRole('timer');
  await expect(timer).toHaveText('00:00');
  await expect(page.locator('astro-island[ssr]:has(.dong-ho)')).toHaveCount(0); // chỉ chờ đảo đồng hồ (đảo trong <details> đóng không hydrate)
  await page.getByRole('button', { name: 'Bắt đầu làm bài' }).click();
  await expect(timer).toHaveText('00:01', { timeout: 3000 });
  await page.getByRole('button', { name: 'Tạm dừng' }).click();
  await page.getByLabel(/Tự đặt thời gian/).fill('45');
  await expect(timer).toHaveText('45:00');
});

test('bài chưa viết hiển thị trang khung', async ({ page }) => {
  await page.goto('bai/e2e-mau/chuong-mau/bai-chua-viet/');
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

test('trang ôn tập tồn tại', async ({ page }) => {
  await page.goto('on-tap/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Ôn tập');
});

test('ôn tập: thẻ đến hạn hiện tên bài, dẫn đúng bài tập và đúng câu Thực chiến', async ({ page }) => {
  const card = (id: string) => ({ id, ease: 2.5, interval: 1, reps: 1, due: 1 });
  const state = {
    version: 2,
    lessons: {},
    exercises: {},
    reviews: {
      'e2e-mau/chuong-mau/bai-mau#bt-1': card('e2e-mau/chuong-mau/bai-mau#bt-1'),
      'de-thi:e2e-mau/tc-0003': card('de-thi:e2e-mau/tc-0003'),
    },
  };
  await page.addInitScript((s) => localStorage.setItem('math-tien-do', s), JSON.stringify(state));
  await page.goto('on-tap/');
  const links = page.locator('#den-han a');
  await expect(links).toHaveText(['Bài mẫu – Bài tập 1', 'Bài mẫu – Thực chiến']);
  await expect(page.locator('#den-han')).not.toContainText('de-thi:');
  await links.nth(1).click();
  await expect(page).toHaveURL(/bai\/e2e-mau\/chuong-mau\/bai-mau\/#tc-e2e-mau-tc-0003$/);
  await expect(page.locator('#tc-e2e-mau-tc-0003')).toHaveCount(1);
});

test('điện thoại: bài học không cuộn ngang cả trang (công thức dòng dài, bảng rộng tự cuộn trong khung)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  for (const p of [FIXTURE_LESSON, 'tien-do/']) {
    await page.goto(p);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), p).toBeLessThanOrEqual(390);
  }
});

test('thanh chuyển môn trên đầu trang: mọi môn theo nhóm, đánh dấu môn hiện tại, chuyển được', async ({ page }) => {
  for (const w of [1280, 390]) {
    await page.setViewportSize({ width: w, height: 800 });
    await page.goto(LESSON);
    const chon = page.locator('.chon-mon');
    await expect(chon.locator('summary')).toContainText('Giải tích hàm một biến');
    await chon.locator('summary').click();
    const links = chon.locator('a[data-chon-mon]');
    expect(await links.count()).toBeGreaterThanOrEqual(11);
    await expect(chon.locator('a[aria-current="true"]')).toHaveText('Giải tích hàm một biến');
    await expect(chon.getByRole('heading', { name: 'Giải tích' })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth), `rộng ${w}`).toBeLessThanOrEqual(w);
    await links.filter({ hasText: 'Lý thuyết xác suất' }).click();
    await expect(page).toHaveURL(/mon\/xac-suat\/$/);
    await expect(page.locator('.chon-mon summary')).toContainText('Lý thuyết xác suất');
  }
  // trang chung: không có môn hiện tại
  await page.goto('tien-do/');
  await expect(page.locator('.chon-mon summary')).toContainText('Chọn môn');
});

test('trang môn: liên kết môn cần học trước và môn học tiếp', async ({ page }) => {
  await page.goto('mon/giai-tich-2/');
  const lq = page.locator('.mon-lien-quan');
  await expect(lq.getByRole('link', { name: 'Giải tích hàm một biến' })).toBeVisible();
});

test('trang Lộ trình: bài nhóm theo môn và chương, giữ đánh dấu tiến độ, không cuộn ngang ở 390px', async ({ page }) => {
  const state = { version: 2, lessons: { 'giai-tich-1/gioi-han/gioi-han-ham-so': { status: 'da-hoc', updatedAt: 1 } }, exercises: {}, reviews: {} };
  await page.addInitScript((s) => localStorage.setItem('math-tien-do', s), JSON.stringify(state));
  await page.goto('./');
  const gt1 = page.locator('[data-lo-trinh-mon="giai-tich-1"]');
  await expect(gt1.locator('summary')).toContainText('Giải tích hàm một biến');
  await gt1.locator('summary').click();
  await expect(gt1.locator('[data-chuong]').first()).toBeVisible();
  await expect(gt1.getByRole('link', { name: 'Giới hạn của hàm số' })).toBeVisible();
  await expect(gt1.locator('[data-trang-thai-bai="giai-tich-1/gioi-han/gioi-han-ham-so"]')).toHaveText('Đã học');
  // không còn danh sách phẳng mọi bài của mọi môn
  await expect(page.getByRole('heading', { name: 'Bài đã có nội dung' })).toHaveCount(0);
  await page.setViewportSize({ width: 390, height: 800 });
  await page.reload();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
