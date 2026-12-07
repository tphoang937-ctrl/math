// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/preact';
import KiemTraGradient from '../../../src/components/tuong-tac/toan-cho-ml/KiemTraGradient';
import DoThiTinhToan from '../../../src/components/tuong-tac/toan-cho-ml/DoThiTinhToan';

afterEach(() => cleanup());

const so = (c: Element, ten: string) => Number(c.querySelector(`[${ten}]`)!.getAttribute(ten));
const json = (c: Element, ten: string) => JSON.parse(c.querySelector(`[${ten}]`)!.getAttribute(ten)!);

describe('KiemTraGradient', () => {
  it('mặc định (sai phân trung tâm, h = 10⁻⁵): sai số tương đối rất nhỏ', () => {
    const { container } = render(<KiemTraGradient />);
    expect(so(container, 'data-sai-so')).toBeLessThan(1e-8);
  });
  it('h = 0,1 với sai phân tiến: sai số lớn hơn hẳn sai phân trung tâm', () => {
    const { container } = render(<KiemTraGradient ham="log-sum-exp" />);
    fireEvent.input(screen.getByRole('slider', { name: /log₁₀ h/ }), { target: { value: '-1' } });
    const tt = so(container, 'data-sai-so');
    fireEvent.change(screen.getByLabelText(/Cách sai phân/), { target: { value: 'tien' } });
    expect(so(container, 'data-sai-so')).toBeGreaterThan(10 * tt);
  });
  it('đổi hàm thì gradient giải tích đổi; xᵀAx tại (1; 1) có gradient (5; 3)', () => {
    const { container } = render(<KiemTraGradient ham="tuyen-tinh" x={[1, 1]} />);
    expect(json(container, 'data-grad')).toEqual([1, 2]);
    fireEvent.change(screen.getByLabelText(/^Hàm/), { target: { value: 'bac-hai' } });
    expect(json(container, 'data-grad')).toEqual([5, 3]);
  });
  it('tại điểm dừng (gradient = 0) không phán "lệch rõ" theo sai số tương đối mà dùng sai số tuyệt đối', () => {
    const { container } = render(<KiemTraGradient ham="bac-hai" x={[0, 0]} />);
    fireEvent.change(screen.getByLabelText(/Cách sai phân/), { target: { value: 'tien' } });
    const doc = container.querySelector('[data-sai-so]')!.textContent!;
    expect(doc).not.toMatch(/lệch rõ/);
    expect(doc).toMatch(/điểm dừng/);
    expect(doc).toMatch(/tuyệt đối/);
  });
  it('hàm bậc hai: báo sai phân trung tâm đúng tuyệt đối (chỉ còn sai số làm tròn); log-sum-exp thì không', () => {
    const { container } = render(<KiemTraGradient ham="bac-hai" />);
    fireEvent.input(screen.getByRole('slider', { name: /log₁₀ h/ }), { target: { value: '-1' } });
    expect(so(container, 'data-sai-so')).toBeLessThan(1e-12);
    expect(container.textContent).toMatch(/bậc hai.*trung tâm.*không có sai số cắt cụt/);
    fireEvent.change(screen.getByLabelText(/^Hàm/), { target: { value: 'log-sum-exp' } });
    expect(container.textContent).not.toMatch(/không có sai số cắt cụt/);
  });
  it('kéo điểm x thì gradient cập nhật', () => {
    const { container } = render(<KiemTraGradient ham="bac-hai" x={[1, 1]} />);
    fireEvent.keyDown(screen.getByRole('slider', { name: /Điểm x/ }), { key: 'ArrowRight' });
    expect(json(container, 'data-grad')[0]).toBeGreaterThan(5);
  });
});

describe('DoThiTinhToan', () => {
  it('chạy hết các bước: gradient của mọi đầu vào hiện ra và đúng', () => {
    const { container } = render(<DoThiTinhToan do_thi="co-ban" />);
    for (let i = 0; i < 7; i++) fireEvent.click(screen.getByRole('button', { name: /Bước sau/ }));
    expect(json(container, 'data-grad-vao')).toEqual({ x: -4, y: -4, z: 3 });
  });
  it('trước khi đi ngược, chưa có gradient nào; bước ngược hiện đạo hàm cục bộ', () => {
    const { container } = render(<DoThiTinhToan do_thi="co-ban" />);
    expect(so(container, 'data-buoc')).toBe(0);
    fireEvent.click(screen.getByRole('button', { name: /Bước sau/ }));
    fireEvent.click(screen.getByRole('button', { name: /Bước sau/ }));
    expect(container.textContent).toMatch(/f = −12/);
    fireEvent.click(screen.getByRole('button', { name: /Bước sau/ }));
    fireEvent.click(screen.getByRole('button', { name: /Bước sau/ }));
    expect(container.textContent).toMatch(/cục bộ/);
    fireEvent.click(screen.getByRole('button', { name: /Bước trước/ }));
    expect(so(container, 'data-buoc')).toBe(3);
  });
  it('đổi giá trị đầu vào bằng thanh trượt thì kết quả đổi', () => {
    const { container } = render(<DoThiTinhToan do_thi="re-nhanh" />);
    fireEvent.click(screen.getByRole('button', { name: /Chạy hết/ }));
    const g = json(container, 'data-grad-vao');
    fireEvent.input(screen.getByRole('slider', { name: /^x/ }), { target: { value: '3' } });
    fireEvent.click(screen.getByRole('button', { name: /Chạy hết/ }));
    expect(json(container, 'data-grad-vao')).not.toEqual(g);
  });
  it('chọn đồ thị nơ-ron: so với sai phân trên mọi đầu vào', () => {
    const { container } = render(<DoThiTinhToan do_thi="no-ron" />);
    fireEvent.click(screen.getByRole('button', { name: /Chạy hết/ }));
    const g = json(container, 'data-grad-vao');
    const sp = json(container, 'data-sai-phan');
    for (const k of Object.keys(g)) expect(g[k]).toBeCloseTo(sp[k], 5);
  });
});
