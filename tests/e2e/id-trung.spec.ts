/**
 * Không id trùng trên một trang sau khi mọi minh hoạ (island Preact) đã hydrate.
 * Lỗi gốc: island nào cũng sinh useId "P0-0"…, nên nhãn ở minh hoạ thứ hai trỏ vào điều khiển
 * của minh hoạ thứ nhất (src/lib/island/use-id.ts). Bài fixture "bai-hai-minh-hoa" có hai
 * <EpsilonDelta> và một <GioiHanHamSo>.
 * Bản build thật được quét toàn bộ bằng `npm run kiem-tra-id-trung` (CI, sau bước build).
 */
import { test, expect, type Page } from '@playwright/test';

const BAI_HAI = 'bai/e2e-mau/chuong-mau/bai-hai-minh-hoa/';

/**
 * Mở mọi mục chia tab ("Hiện tất cả") và mọi lời giải (<details> đóng): island bên trong không bao giờ
 * thấy được nên không hydrate. Rồi cuộn tới từng island (client:visible) và chờ Astro hydrate xong
 * (bỏ thuộc tính ssr).
 */
async function hydrateHet(page: Page) {
  const tatCa = page.locator('[data-hien-tat-ca]');
  for (let i = 0; i < (await tatCa.count()); i++) await tatCa.nth(i).click();
  await page.evaluate(() => document.querySelectorAll('details').forEach((d) => (d.open = true)));
  // chỉ island đang hiển thị (island trong vùng ẩn khác của trang không bao giờ hydrate)
  const islands = page.locator('astro-island:visible');
  const n = await islands.count();
  // cuộn tới từng island rồi chờ chính nó hydrate (cuộn lướt qua cả loạt thì IntersectionObserver có thể bỏ sót)
  for (let i = 0; i < n; i++) {
    const isl = islands.nth(i);
    const ten = await isl.getAttribute('component-url');
    await isl.scrollIntoViewIfNeeded({ timeout: 5000 });
    await expect(isl, `island ${i}: ${ten}`).not.toHaveAttribute('ssr', { timeout: 10_000 });
  }
  return n;
}

async function idTrung(page: Page) {
  return page.evaluate(() => {
    const dem = new Map<string, number>();
    for (const el of document.querySelectorAll('[id]')) dem.set(el.id, (dem.get(el.id) ?? 0) + 1);
    return Object.fromEntries([...dem].filter(([, k]) => k > 1));
  });
}

function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  return errors;
}

for (const [ten, url] of [
  ['bài có hai minh hoạ cùng loại', BAI_HAI],
  ['bài mẫu', 'bai/e2e-mau/chuong-mau/bai-mau/'],
] as const) {
  test(`không id trùng sau khi hydrate: ${ten}`, async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto(url);
    expect(await hydrateHet(page)).toBeGreaterThan(0);
    expect(await idTrung(page)).toEqual({});
    // mọi nhãn for= trỏ vào một điều khiển nằm trong cùng minh hoạ với nhãn
    const lech = await page.evaluate(() =>
      [...document.querySelectorAll('astro-island label[for]')]
        .filter((l) => {
          const t = document.getElementById(l.getAttribute('for')!);
          return !t || t.closest('astro-island') !== l.closest('astro-island');
        })
        .map((l) => l.textContent),
    );
    expect(lech).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test('bấm nhãn ở minh hoạ thứ hai điều khiển đúng minh hoạ thứ hai', async ({ page }) => {
  await page.goto(BAI_HAI);
  await hydrateHet(page);
  const minhHoa = page.locator('[data-thanh-phan="EpsilonDelta"] astro-island');
  await expect(minhHoa).toHaveCount(2);
  const [m1, m2] = [minhHoa.nth(0), minhHoa.nth(1)];

  await m2.locator('label', { hasText: 'Ví dụ' }).click();
  await expect(m2.getByRole('combobox', { name: 'Ví dụ' })).toBeFocused();

  const eps1 = await m1.locator('.tt-slider', { hasText: 'ε' }).locator('output').textContent();
  const eps2 = await m2.locator('.tt-slider', { hasText: 'ε' }).locator('output').textContent();
  await m2.locator('.tt-slider label', { hasText: 'ε' }).click();
  await expect(m2.locator('.tt-slider', { hasText: 'ε' }).getByRole('slider')).toBeFocused();
  await page.keyboard.press('End');
  await expect(m2.locator('.tt-slider', { hasText: 'ε' }).locator('output')).not.toHaveText(eps2!);
  await expect(m1.locator('.tt-slider', { hasText: 'ε' }).locator('output')).toHaveText(eps1!);
});
