/**
 * Kiểm tra tự động: thành phần tương tác (src/components/tuong-tac/**) không dùng id cứng hay
 * useId trực tiếp, chỉ dùng useIdTT của lõi, để id duy nhất trên toàn trang (xem island-id.test.tsx).
 * Viết trước src/lib/id-cung.ts (TDD).
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { describe, expect, it } from 'vitest';
import { timIdCung } from '../../src/lib/id-cung';

const root = join(import.meta.dirname, '../..');
const thuMuc = join(root, 'src/components/tuong-tac');

function* walk(p: string): Generator<string> {
  for (const f of readdirSync(p)) {
    const q = join(p, f);
    if (statSync(q).isDirectory()) yield* walk(q);
    else if (/\.(tsx|ts)$/.test(q)) yield q;
  }
}

describe('timIdCung (bộ dò)', () => {
  it('bắt id chuỗi cứng, url(#…) cứng, for/aria-* cứng', () => {
    const src = [
      '<marker id="ctrr-mui" />',
      '<line marker-end="url(#ctrr-mui)" />',
      "<g clip-path='url(#clip)' />",
      '<label for="o-nhap">x</label>',
      '<p aria-describedby="goi-y" />',
      '<svg aria-labelledby="tieu-de" />',
    ].join('\n');
    expect(timIdCung(src).map((l) => l.dong)).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it('bắt id dựng từ props/kích thước thay vì hook (trùng khi hai bản cùng props)', () => {
    expect(timIdCung('<clipPath id={`clip-${width}-${height}`} />')).toHaveLength(1);
    expect(timIdCung('<g clip-path={`url(#clip-${width}-${height})`} />')).toHaveLength(1);
    expect(timIdCung("<p id={'co-dinh'} />")).toHaveLength(1);
  });

  it('bắt useId gọi trực tiếp từ preact/hooks (dùng useIdTT của lõi)', () => {
    expect(timIdCung("import { useId, useState } from 'preact/hooks';")).toHaveLength(1);
    expect(timIdCung("import { useState } from 'preact/hooks';")).toEqual([]);
  });

  it('chấp nhận id lấy từ hook (biến, hoặc chuỗi mẫu bắt đầu bằng biến)', () => {
    const src = [
      "const id = useIdTT('mui');",
      '<marker id={id} />',
      '<clipPath id={`${id}-c${i}`} />',
      '<g clip-path={`url(#${id}-c${i})`} />',
      '<label for={inputId}>x</label>',
      '<p aria-describedby={`${id}-goi-y`} />',
      '<a href="#bai-tap">x</a>',
      '<p data-id="x" class="id-x" />',
    ].join('\n');
    expect(timIdCung(src)).toEqual([]);
  });
});

describe('thành phần tương tác không dùng id cứng', () => {
  it('mọi file trong src/components/tuong-tac', () => {
    const loi: string[] = [];
    for (const f of walk(thuMuc)) {
      const rel = relative(root, f).split(sep).join('/');
      if (rel.endsWith('core/useIdTT.ts')) continue;
      for (const l of timIdCung(readFileSync(f, 'utf8'))) loi.push(`${rel}:${l.dong}: ${l.ly_do}: ${l.doan}`);
    }
    expect(loi, 'dùng useIdTT của lõi (AGENTS.md mục 7)').toEqual([]);
  });
});
