/**
 * Bộ điều khiển tab phía trình duyệt (src/lib/tab.ts): tiếp cận tăng cường trên khung tab do build sinh ra
 * (rehype-chia-tab, ThucChien). Không có JS: mọi ô hiện. Có JS: chuẩn WAI-ARIA tablist/tab/tabpanel,
 * mũi tên/Home/End, "Hiện tất cả", nhớ tab theo bài, mở đúng tab khi nhảy tới phần tử bên trong.
 * Viết trước khi có mã (TDD).
 * @vitest-environment jsdom
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { chiSoKeTiep, ganTab, hienPhanTu, KHOA_TAB } from '../../src/lib/tab';

function boNho(dau: Record<string, string> = {}): Storage {
  const m = new Map(Object.entries(dau));
  return {
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => void m.set(k, String(v)),
    removeItem: (k) => void m.delete(k),
    clear: () => m.clear(),
    key: () => null,
    get length() {
      return m.size;
    },
  };
}

const HTML = `
<div class="chia-tab" data-chia-tab="bai-tap">
  <div class="thanh-tab" data-thanh-tab hidden>
    <div class="ds-tab" data-ds-tab data-nhan="Bài tập theo mức độ">
      <button type="button" data-tab="nhan-biet" aria-controls="tab-bai-tap-nhan-biet">Nhận biết</button>
      <button type="button" data-tab="thong-hieu" aria-controls="tab-bai-tap-thong-hieu">Thông hiểu</button>
      <button type="button" data-tab="van-dung" aria-controls="tab-bai-tap-van-dung">Vận dụng</button>
    </div>
    <button type="button" data-hien-tat-ca>Hiện tất cả</button>
  </div>
  <div class="o-tab" id="tab-bai-tap-nhan-biet" data-o-tab="nhan-biet"><section id="bt-1">1</section></div>
  <div class="o-tab" id="tab-bai-tap-thong-hieu" data-o-tab="thong-hieu"><section id="bt-2">2</section></div>
  <div class="o-tab" id="tab-bai-tap-van-dung" data-o-tab="van-dung"><section id="bt-3">3</section></div>
</div>`;

const $ = (s: string) => document.querySelector<HTMLElement>(s)!;
const nut = () => [...document.querySelectorAll<HTMLButtonElement>('[data-tab]')];
const o = () => [...document.querySelectorAll<HTMLElement>('[data-o-tab]')];
const phim = (el: HTMLElement, key: string) => el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));

describe('chiSoKeTiep', () => {
  it('mũi tên vòng quanh, Home/End, phím khác thì null', () => {
    expect(chiSoKeTiep('ArrowRight', 0, 3)).toBe(1);
    expect(chiSoKeTiep('ArrowRight', 2, 3)).toBe(0);
    expect(chiSoKeTiep('ArrowLeft', 0, 3)).toBe(2);
    expect(chiSoKeTiep('Home', 2, 3)).toBe(0);
    expect(chiSoKeTiep('End', 0, 3)).toBe(2);
    expect(chiSoKeTiep('a', 0, 3)).toBeNull();
  });
});

describe('ganTab', () => {
  beforeEach(() => {
    document.body.innerHTML = HTML;
  });

  it('dựng vai trò ARIA, hiện thanh tab, chỉ ô đầu hiện', () => {
    ganTab($('.chia-tab'), { bai: 'mon/c/b', boNho: boNho() });
    expect($('[data-thanh-tab]').hidden).toBe(false);
    expect($('[data-ds-tab]').getAttribute('role')).toBe('tablist');
    expect($('[data-ds-tab]').getAttribute('aria-label')).toBe('Bài tập theo mức độ');
    expect(nut().map((b) => [b.getAttribute('role'), b.getAttribute('aria-selected'), b.tabIndex])).toEqual([
      ['tab', 'true', 0],
      ['tab', 'false', -1],
      ['tab', 'false', -1],
    ]);
    expect(o().map((x) => [x.getAttribute('role'), x.hidden, x.getAttribute('aria-labelledby')])).toEqual([
      ['tabpanel', false, nut()[0].id],
      ['tabpanel', true, nut()[1].id],
      ['tabpanel', true, nut()[2].id],
    ]);
  });

  it('bấm chọn tab; bàn phím mũi tên/Home/End chuyển tab và focus; nhớ tab theo bài', () => {
    const s = boNho();
    ganTab($('.chia-tab'), { bai: 'mon/c/b', boNho: s });
    nut()[1].click();
    expect(o().map((x) => x.hidden)).toEqual([true, false, true]);
    phim(nut()[1], 'ArrowRight');
    expect(document.activeElement).toBe(nut()[2]);
    expect(nut()[2].getAttribute('aria-selected')).toBe('true');
    phim(nut()[2], 'Home');
    expect(document.activeElement).toBe(nut()[0]);
    phim(nut()[0], 'ArrowLeft');
    expect(document.activeElement).toBe(nut()[2]);
    expect(o().map((x) => x.hidden)).toEqual([true, true, false]);
    expect(JSON.parse(s.getItem(KHOA_TAB)!)).toEqual({ 'mon/c/b': { 'bai-tap': 'van-dung' } });

    // tải lại: mở đúng tab đã nhớ
    document.body.innerHTML = HTML;
    ganTab($('.chia-tab'), { bai: 'mon/c/b', boNho: s });
    expect(o().map((x) => x.hidden)).toEqual([true, true, false]);
  });

  it('Hiện tất cả: mọi ô hiện, nút báo trạng thái; chọn một tab thì về chế độ tab', () => {
    ganTab($('.chia-tab'), { bai: 'b', boNho: boNho() });
    const tatCa = $('[data-hien-tat-ca]');
    tatCa.click();
    expect(o().every((x) => !x.hidden)).toBe(true);
    expect(tatCa.getAttribute('aria-pressed')).toBe('true');
    expect($('.chia-tab').hasAttribute('data-tat-ca')).toBe(true);
    nut()[2].click();
    expect(o().map((x) => x.hidden)).toEqual([true, true, false]);
    expect(tatCa.getAttribute('aria-pressed')).toBe('false');
  });

  it('cuối mỗi ô (trừ ô cuối) có nút sang tab tiếp theo, bấm thì chọn tab đó và đưa thanh tab vào tầm nhìn', () => {
    ganTab($('.chia-tab'), { bai: 'b', boNho: boNho() });
    const tiep = o().map((x) => x.querySelector<HTMLButtonElement>(':scope > .tab-tiep button'));
    expect(tiep.map((b) => b?.textContent?.trim() ?? null)).toEqual(['Tiếp: Thông hiểu', 'Tiếp: Vận dụng', null]);
    tiep[0]!.click();
    expect(o().map((x) => x.hidden)).toEqual([true, false, true]);
    expect(document.activeElement).toBe(nut()[1]);
  });

  it('localStorage hỏng hoặc tab đã nhớ không còn: không lỗi, về tab đầu', () => {
    const hong = { getItem: () => '{không phải json', setItem: () => { throw new Error('x'); } } as unknown as Storage;
    expect(() => ganTab($('.chia-tab'), { bai: 'b', boNho: hong })).not.toThrow();
    expect(o()[0].hidden).toBe(false);
    expect(() => nut()[1].click()).not.toThrow();
    document.body.innerHTML = HTML;
    ganTab($('.chia-tab'), { bai: 'b', boNho: boNho({ [KHOA_TAB]: JSON.stringify({ b: { 'bai-tap': 'da-xoa' } }) }) });
    expect(o()[0].hidden).toBe(false);
  });

  it('hienPhanTu: phần tử nằm trong tab đang ẩn thì chọn đúng tab (neo sâu, thanh mục lục)', () => {
    ganTab($('.chia-tab'), { bai: 'b', boNho: boNho() });
    expect(hienPhanTu($('#bt-3'))).toBe(true);
    expect(o().map((x) => x.hidden)).toEqual([true, true, false]);
    expect(nut()[2].getAttribute('aria-selected')).toBe('true');
    // phần tử ngoài khung tab: không làm gì
    const ngoai = document.createElement('p');
    document.body.append(ngoai);
    expect(hienPhanTu(ngoai)).toBe(false);
  });
});
