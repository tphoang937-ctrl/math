// @vitest-environment jsdom
// Hồi quy cho các lỗi tìm thấy khi rà soát minh hoạ chương Không gian vectơ, Ánh xạ tuyến tính, Trị riêng (và Định thức).
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/preact';
import ToaDoTheoCoSo from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/minh-hoa/ToaDoTheoCoSo';
import MaTranTheoCoSo from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/minh-hoa/MaTranTheoCoSo';
import CheoHoa3D from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/minh-hoa/CheoHoa3D';
import DinhThucTamGiac from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/minh-hoa/DinhThucTamGiac';

afterEach(() => cleanup());

const attr = (c: Element, a: string) => c.querySelector(`[${a}]`)?.getAttribute(a);
/** Mã TeX gốc của mọi công thức KaTeX trong khung (KaTeX ghi lại trong thẻ annotation). */
const texGoc = (c: Element) => [...c.querySelectorAll('annotation')].map((a) => a.textContent ?? '');
/** Chữ cái riêng của tiếng Việt: KaTeX không có glyph cho chúng. */
const CHU_VIET = /[ăâđêôơưĂÂĐÊÔƠƯẠ-ỹ]/;

describe('ToaDoTheoCoSo: công thức x = P[x]_B', () => {
  it('giữ nguyên lệnh \\quad và \\, (không bị JS nuốt dấu gạch chéo thành chữ "quad")', () => {
    const { container } = render(<ToaDoTheoCoSo b1={[1, 1]} b2={[-1, 1]} x={[3, 1]} />);
    const tex = texGoc(container.querySelector('[data-ma-tran-chuyen]')!).join(' ');
    expect(tex).toContain('\\quad');
    expect(tex).toContain('P\\,[x]_B');
    expect(tex).not.toMatch(/(^|[^\\])quad/);
  });
});

describe('MaTranTheoCoSo: lời giải thích khi ma trận theo B đã chéo', () => {
  it('đối xứng, b₁ vuông góc với trục và b₂ nằm trên trục: không được nói "b₁ nằm trên trục"', () => {
    const { container } = render(<MaTranTheoCoSo anh_xa="doi-xung" b1={[-1, 2]} b2={[2, 1]} />);
    expect(attr(container, 'data-ma-tran-b')).toBe('-1,0;0,1');
    expect(container.textContent).not.toMatch(/b₁ nằm trên trục/);
    expect(container.textContent).toMatch(/b₂ nằm trên trục đối xứng/);
    expect(container.textContent).toMatch(/b₁ vuông góc với trục/);
  });
  it('chiếu, b₁ vuông góc: b₁ bị ép về 0, b₂ giữ nguyên', () => {
    const { container } = render(<MaTranTheoCoSo anh_xa="chieu" b1={[-1, 2]} b2={[4, 2]} />);
    expect(attr(container, 'data-ma-tran-b')).toBe('0,0;0,1');
    expect(container.textContent).toMatch(/b₁ vuông góc với đường chiếu nên bị ép về 0/);
    expect(container.textContent).toMatch(/b₂ nằm trên đường chiếu nên giữ nguyên/);
  });
  it('cơ sở mẫu vẫn giải thích đúng như trước', () => {
    const { container } = render(<MaTranTheoCoSo anh_xa="co-gian" b1={[1, 0]} b2={[0, 1]} />);
    fireEvent.click(screen.getByRole('button', { name: /cơ sở thích hợp/ }));
    expect(container.textContent).toMatch(/b₁ nằm trên phương \(1; 1\)/);
    expect(container.textContent).toMatch(/b₂ nằm trên phương \(1; 2\)/);
  });
});

describe('CheoHoa3D: ma trận vô hướng λI', () => {
  it('không gian riêng là cả ℝ³: chéo hoá được và tô cả khối', () => {
    const { container } = render(<CheoHoa3D A={[[2, 0, 0], [0, 2, 0], [0, 0, 2]]} />);
    expect(attr(container, 'data-cheo-hoa')).toBe('co');
    expect(attr(container, 'data-tri-rieng')).toBe('2:3:3');
    expect(container.querySelector('[data-ca-khoi]')).not.toBeNull();
  });
});

describe('công thức trong minh hoạ không chứa chữ tiếng Việt (KaTeX thiếu glyph)', () => {
  it('DinhThucTamGiac', () => {
    const B = [
      [0, 2, 1],
      [1, 1, 1],
      [2, 0, 3],
    ];
    const { container } = render(<DinhThucTamGiac maTran={B} />);
    fireEvent.click(screen.getByRole('button', { name: 'Bước tiếp' }));
    for (const t of texGoc(container)) expect(t).not.toMatch(CHU_VIET);
  });
  it('CheoHoa3D, MaTranTheoCoSo, ToaDoTheoCoSo', () => {
    for (const el of [<CheoHoa3D />, <MaTranTheoCoSo />, <ToaDoTheoCoSo />]) {
      const { container, unmount } = render(el);
      for (const t of texGoc(container)) expect(t).not.toMatch(CHU_VIET);
      unmount();
    }
  });
});
