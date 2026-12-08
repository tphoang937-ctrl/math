// @vitest-environment jsdom
/** Hook id dùng chung của lõi: useIdTT(ten). Viết trước core/useIdTT.ts (TDD). */
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/preact';
import { useIdTT } from '../../src/components/tuong-tac/core';

afterEach(() => cleanup());

function Hai() {
  const a = useIdTT('mui');
  const b = useIdTT('mui');
  const c = useIdTT();
  return <p data-a={a} data-b={b} data-c={c} />;
}

describe('useIdTT', () => {
  it('mỗi lần gọi một id khác nhau, có tên gợi nhớ, hợp lệ cho bộ chọn CSS và url(#…)', () => {
    const { container } = render(<Hai />);
    const p = container.querySelector('p')!;
    const ids = ['data-a', 'data-b', 'data-c'].map((k) => p.getAttribute(k)!);
    expect(new Set(ids).size).toBe(3);
    expect(ids[0]).toMatch(/^mui-/);
    for (const id of ids) expect(id).toMatch(/^[A-Za-z][\w-]*$/);
  });

  it('ổn định qua các lần render lại', () => {
    const { container, rerender } = render(<Hai />);
    const truoc = container.innerHTML;
    rerender(<Hai />);
    expect(container.innerHTML).toBe(truoc);
  });

  it('tên lạ được làm sạch thành id hợp lệ', () => {
    function X() {
      return <p id={useIdTT('1 mũi tên')} />;
    }
    const { container } = render(<X />);
    expect(container.querySelector('p')!.id).toMatch(/^[A-Za-z][\w-]*$/);
  });
});
