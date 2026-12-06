/** Chụp ảnh màn hình minh hoạ các bài mẫu: npm run chup-anh (không chạy trong test thường). */
import { test, expect } from '@playwright/test';

test.skip(!process.env.CHUP_ANH, 'chỉ chạy khi CHUP_ANH=1');

const SHOTS: [string, string, string][] = [
  ['tong-quan', '', 'main'],
  ['gioi-han-ham-so', 'bai/giai-tich-1/gioi-han/gioi-han-ham-so/', '[data-thanh-phan="GioiHanHamSo"]'],
  ['epsilon-delta', 'bai/giai-tich-1/gioi-han/gioi-han-ham-so/', '[data-thanh-phan="EpsilonDelta"]'],
  ['gioi-han-day-so', 'bai/giai-tich-1/day-so/gioi-han-day-so/', '[data-thanh-phan="GioiHanDaySo"]'],
  ['cat-tuyen-tiep-tuyen', 'bai/giai-tich-1/dao-ham/khai-niem-dao-ham/', '[data-thanh-phan="CatTuyenTiepTuyen"]'],
  ['tong-riemann', 'bai/giai-tich-1/tich-phan/tich-phan-xac-dinh/', '[data-thanh-phan="TongRiemann"]'],
  ['bien-doi-tuyen-tinh', 'bai/dai-so-tuyen-tinh/anh-xa-tuyen-tinh/bien-doi-tuyen-tinh-2d/', '[data-thanh-phan="BienDoiTuyenTinh"]'],
  ['phan-phoi-nhi-thuc', 'bai/xac-suat/bien-ngau-nhien-roi-rac/phan-phoi-nhi-thuc/', '[data-thanh-phan="PhanPhoiNhiThuc"]'],
  ['bai-tap', 'bai/giai-tich-1/gioi-han/gioi-han-ham-so/', '#bt-4'],
  ['thuc-chien', 'bai/giai-tich-1/gioi-han/gioi-han-ham-so/', '.thuc-chien'],
  ['do-thi-mon', 'mon/giai-tich-1/', '.khung-do-thi'],
];

for (const [name, path, sel] of SHOTS) {
  test(`chụp ${name}`, async ({ page }) => {
    await page.goto(path);
    const el = page.locator(sel).first();
    await el.scrollIntoViewIfNeeded();
    if (sel.startsWith('[data-thanh-phan')) await expect(el.locator('astro-island[ssr]')).toHaveCount(0);
    if (name === 'epsilon-delta') await el.getByRole('button', { name: 'Gợi ý δ' }).click();
    if (name === 'gioi-han-ham-so') {
      await el.getByLabel('Hiện giới hạn một phía').check();
      const p = el.getByRole('slider', { name: 'Điểm x bên phải a' });
      await p.focus();
      for (let i = 0; i < 6; i++) await page.keyboard.press('Shift+ArrowLeft');
    }
    if (name === 'tong-riemann') await el.getByLabel(/Số đoạn chia n/).fill('16');
    if (name === 'bai-tap') await el.getByText('Hiện lời giải').click();
    if (name === 'thuc-chien') await el.getByText('Hiện lời giải').first().click();
    await page.waitForTimeout(300);
    await el.screenshot({ path: `docs/anh-chup/${name}.png` });
  });
}
