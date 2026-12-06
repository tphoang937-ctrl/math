/**
 * Chọn giao diện sáng/tối (src/lib/giao-dien.ts). Một cơ chế duy nhất: thuộc tính data-theme trên <html>
 * khi người học tự chọn; không có thuộc tính thì CSS theo prefers-color-scheme của hệ thống
 * (color-scheme: light dark + light-dark() trong src/styles/global.css). Viết trước khi có mã (TDD).
 * @vitest-environment jsdom
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { apDungGiaoDien, apDungGiaoDienSom, docLuaChon, KHOA_GIAO_DIEN, luuLuaChon } from '../../src/lib/giao-dien';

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
const boNhoHong = {
  getItem() {
    throw new Error('SecurityError');
  },
  setItem() {
    throw new Error('QuotaExceeded');
  },
  removeItem() {
    throw new Error('SecurityError');
  },
} as unknown as Storage;

describe('giao diện sáng/tối', () => {
  beforeEach(() => {
    document.documentElement.removeAttribute('data-theme');
  });

  it('đọc lựa chọn: mặc định theo hệ thống; giá trị lạ hoặc bộ nhớ hỏng cũng về hệ thống', () => {
    expect(docLuaChon(boNho())).toBe('he-thong');
    expect(docLuaChon(boNho({ [KHOA_GIAO_DIEN]: 'toi' }))).toBe('toi');
    expect(docLuaChon(boNho({ [KHOA_GIAO_DIEN]: 'sang' }))).toBe('sang');
    expect(docLuaChon(boNho({ [KHOA_GIAO_DIEN]: 'tim' }))).toBe('he-thong');
    expect(docLuaChon(boNhoHong)).toBe('he-thong');
    expect(docLuaChon(undefined)).toBe('he-thong');
  });

  it('lưu lựa chọn; chọn theo hệ thống thì xoá khoá; bộ nhớ hỏng không ném lỗi', () => {
    const s = boNho();
    luuLuaChon(s, 'toi');
    expect(s.getItem(KHOA_GIAO_DIEN)).toBe('toi');
    luuLuaChon(s, 'he-thong');
    expect(s.getItem(KHOA_GIAO_DIEN)).toBeNull();
    expect(() => luuLuaChon(boNhoHong, 'sang')).not.toThrow();
  });

  it('áp dụng: sáng/tối đặt data-theme, theo hệ thống thì bỏ thuộc tính', () => {
    const html = document.documentElement;
    apDungGiaoDien(html, 'toi');
    expect(html.dataset.theme).toBe('dark');
    apDungGiaoDien(html, 'sang');
    expect(html.dataset.theme).toBe('light');
    apDungGiaoDien(html, 'he-thong');
    expect(html.hasAttribute('data-theme')).toBe(false);
  });

  it('script chạy sớm (chèn nguyên văn vào <head>) tự đủ, đọc localStorage, an toàn khi lỗi', () => {
    const html = document.documentElement;
    // script được nhúng bằng Function.toString(): không được tham chiếu biến ngoài hàm
    const chen = new Function('window', 'document', `(${apDungGiaoDienSom.toString()})(window, document)`);
    chen({ localStorage: boNho({ [KHOA_GIAO_DIEN]: 'toi' }) }, document);
    expect(html.dataset.theme).toBe('dark');
    chen({ localStorage: boNho() }, document);
    expect(html.hasAttribute('data-theme')).toBe(false);
    expect(() => chen({ get localStorage() { throw new Error('bị chặn'); } }, document)).not.toThrow();
  });
});
