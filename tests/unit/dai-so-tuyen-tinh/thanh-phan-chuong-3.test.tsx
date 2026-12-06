// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/preact';
import KiemTraKhongGianCon, { thuocTap, chieuVaoTap } from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/minh-hoa/KiemTraKhongGianCon';
import ToHopTuyenTinh from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/minh-hoa/ToHopTuyenTinh';
import ToaDoTheoCoSo from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/minh-hoa/ToaDoTheoCoSo';

afterEach(() => cleanup());

describe('tập con của R² (logic)', () => {
  it('thuocTap đúng với từng tập', () => {
    expect(thuocTap('duong-qua-goc', [2, 1])).toBe(true);
    expect(thuocTap('duong-qua-goc', [1, 1])).toBe(false);
    expect(thuocTap('duong-khong-qua-goc', [0, 1])).toBe(true);
    expect(thuocTap('duong-khong-qua-goc', [0, 0])).toBe(false);
    expect(thuocTap('goc-phan-tu-1', [1, 2])).toBe(true);
    expect(thuocTap('goc-phan-tu-1', [-1, 2])).toBe(false);
    expect(thuocTap('hai-truc', [0, 3])).toBe(true);
    expect(thuocTap('hai-truc', [1, 3])).toBe(false);
    expect(thuocTap('parabol', [2, 2])).toBe(true);
    expect(thuocTap('mat-phang', [-7, 3])).toBe(true);
  });
  it('chieuVaoTap đưa điểm về trong tập', () => {
    for (const t of ['duong-qua-goc', 'duong-khong-qua-goc', 'goc-phan-tu-1', 'hai-truc', 'parabol', 'mat-phang'] as const) {
      expect(thuocTap(t, chieuVaoTap(t, [1.3, -0.7]))).toBe(true);
    }
  });
});

describe('KiemTraKhongGianCon', () => {
  it('ghi nhãn u, v, u + v, k·u trên hình', () => {
    const { container } = render(<KiemTraKhongGianCon tap="duong-qua-goc" />);
    const nhan = [...container.querySelectorAll('svg .tt-label')].map((e) => e.textContent);
    expect(nhan).toEqual(expect.arrayContaining(['u', 'v', 'u + v', 'k·u']));
  });
  it('đường thẳng qua gốc: cả ba điều kiện đều thoả', () => {
    const { container } = render(<KiemTraKhongGianCon tap="duong-qua-goc" />);
    expect(container.querySelector('[data-ket-luan]')?.getAttribute('data-ket-luan')).toBe('la');
  });
  it('đường thẳng không qua gốc: không chứa vectơ 0', () => {
    const { container } = render(<KiemTraKhongGianCon tap="duong-khong-qua-goc" />);
    expect(container.textContent).toMatch(/không chứa vectơ 0/);
    expect(container.querySelector('[data-ket-luan]')?.getAttribute('data-ket-luan')).toBe('khong');
  });
  it('góc phần tư thứ nhất: nhân với số âm thì ra khỏi tập', () => {
    const { container } = render(<KiemTraKhongGianCon tap="goc-phan-tu-1" />);
    expect(container.textContent).toMatch(/k·u không thuộc/);
  });
  it('hợp hai trục: tổng hai vectơ ra khỏi tập; đổi tập bằng ô chọn', () => {
    const { container } = render(<KiemTraKhongGianCon tap="mat-phang" />);
    fireEvent.change(screen.getByLabelText(/Tập con S/), { target: { value: 'hai-truc' } });
    expect(container.textContent).toMatch(/u \+ v không thuộc/);
  });
});

describe('ToHopTuyenTinh', () => {
  it('ghi nhãn u, v, w trên hình', () => {
    const { container } = render(<ToHopTuyenTinh u={[2, 1]} v={[1, 2]} w={[4, 5]} />);
    const nhan = [...container.querySelectorAll('svg .tt-label')].map((e) => e.textContent);
    expect(nhan).toEqual(expect.arrayContaining(['u', 'v', 'w']));
  });
  it('u, v không cùng phương: span là cả mặt phẳng, tìm được hệ số của w', () => {
    const { container } = render(<ToHopTuyenTinh u={[2, 1]} v={[1, 2]} w={[4, 5]} />);
    expect(container.textContent).toMatch(/cả mặt phẳng/);
    expect(container.textContent).toContain('w = 1·u + 2·v');
  });
  it('bấm nút thì đặt a, b để tổ hợp trùng w', () => {
    const { container } = render(<ToHopTuyenTinh u={[2, 1]} v={[1, 2]} w={[4, 5]} />);
    fireEvent.click(screen.getByRole('button', { name: /Đặt a, b để tới w/ }));
    expect(container.textContent).toContain('a·u + b·v = (4; 5)');
  });
  it('u, v cùng phương: span là một đường thẳng, w ngoài đường đó không biểu diễn được', () => {
    const { container } = render(<ToHopTuyenTinh u={[1, 2]} v={[2, 4]} w={[1, 1]} />);
    expect(container.textContent).toMatch(/một đường thẳng/);
    expect(container.textContent).toMatch(/w không thuộc span/);
  });
});

describe('ToaDoTheoCoSo', () => {
  it('toạ độ theo cơ sở B khác toạ độ chính tắc', () => {
    const { container } = render(<ToaDoTheoCoSo b1={[1, 1]} b2={[-1, 1]} x={[3, 1]} />);
    expect(container.textContent).toContain('[x]_E = (3; 1)');
    expect(container.textContent).toContain('[x]_B = (2; −1)');
  });
  it('hiện ma trận chuyển P = (b₁ b₂) với x = P·[x]_B', () => {
    const { container } = render(<ToaDoTheoCoSo b1={[1, 1]} b2={[-1, 1]} x={[3, 1]} />);
    expect(container.querySelector('[data-ma-tran-chuyen]')?.getAttribute('data-ma-tran-chuyen')).toBe('1,-1;1,1');
  });
  it('hai vectơ cùng phương thì không phải cơ sở', () => {
    const { container } = render(<ToaDoTheoCoSo b1={[1, 2]} b2={[-2, -4]} x={[3, 1]} />);
    expect(container.textContent).toMatch(/không phải cơ sở/);
  });
});
