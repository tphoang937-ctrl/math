// @vitest-environment jsdom
/** Tex trong thư viện lõi: công thức KaTeX bên trong thành phần Preact (thay cho các bản Tex.tsx riêng của từng môn). */
import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/preact';
import { Tex } from '../../src/components/tuong-tac/core';

describe('Tex (lõi)', () => {
  it('dựng công thức dòng bằng KaTeX, có lớp tt-tex và lớp riêng của môn', () => {
    const { container } = render(<Tex tex="a \ne b" class="cst-tex" />);
    const span = container.firstElementChild!;
    expect(span.className).toBe('tt-tex cst-tex');
    expect(span.querySelector('.katex')).not.toBeNull();
    expect(span.querySelector('.katex-display')).toBeNull();
    expect(span.querySelector('annotation')!.textContent).toBe('a \\ne b');
  });
  it('display: công thức khối, thêm lớp tt-tex-khoi (tự cuộn ngang)', () => {
    const { container } = render(<Tex tex="x^2" display />);
    const span = container.firstElementChild!;
    expect(span.className).toBe('tt-tex tt-tex-khoi');
    expect(span.querySelector('.katex-display')).not.toBeNull();
  });
  it('TeX sai không làm hỏng thành phần (hiện lỗi tại chỗ)', () => {
    const { container } = render(<Tex tex="\frac{1}{" />);
    expect(container.querySelector('.katex-error')).not.toBeNull();
  });
});
