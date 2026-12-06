/**
 * Khung "Công thức" (<CongThuc>): gom danh sách công thức độc lập cần nhớ, mỗi mục một công thức (AGENTS.md mục 3).
 * Thành phần .astro không chạy được trong vitest (không có trình biên dịch Astro), nên test kiểm hợp đồng ở mã nguồn:
 * có đăng ký dùng không cần import, nhãn "Công thức", kiểu chỉ dùng token, công thức dài cuộn ngang trong khung.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const doc = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');

describe('khung Công thức', () => {
  it('đăng ký trong co-ban.ts (dùng trong MDX không cần import)', () => {
    const s = doc('src/components/mdx/co-ban.ts');
    expect(s).toMatch(/import CongThuc from '\.\.\/bai-hoc\/CongThuc\.astro'/);
    expect(s).toMatch(/^\s+CongThuc,$/m);
  });

  it('dựng bằng Hop với loại cong-thuc, nhãn "Công thức"', () => {
    expect(doc('src/components/bai-hoc/CongThuc.astro')).toMatch(/<Hop loai="cong-thuc"/);
    expect(doc('src/components/bai-hoc/Hop.astro')).toMatch(/'cong-thuc': 'Công thức'/);
  });

  it('CSS: chỉ dùng token, danh sách mỗi mục một dòng, mục dài cuộn ngang trong khung', () => {
    const css = doc('src/styles/global.css');
    const rules = [...css.matchAll(/\.hop-cong-thuc[^{]*\{[^}]*\}/g)].map((m) => m[0]);
    expect(rules.length).toBeGreaterThan(0);
    const all = rules.join('\n');
    expect(all).not.toMatch(/#[0-9a-f]{3,8}\b|rgb\(/i);
    expect(all).toMatch(/--mau:\s*var\(--mau-cong-thuc\)/);
    expect(all).toMatch(/\.hop-cong-thuc li[^{]*\{[^}]*overflow-x:\s*auto/);
    expect(css).toMatch(/--mau-cong-thuc:\s*light-dark\(/);
  });
});
