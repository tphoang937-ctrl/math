// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/preact';
import TichVoHuong from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/minh-hoa/TichVoHuong';

afterEach(() => cleanup());

const thuocTinh = (c: Element, ten: string) => c.querySelector(`[${ten}]`)?.getAttribute(ten);

describe('TichVoHuong', () => {
  it('hiện tích vô hướng theo toạ độ, độ dài và góc nhọn', () => {
    const { container } = render(<TichVoHuong u={[4, 0]} v={[2, 3]} />);
    expect(thuocTinh(container, 'data-tvh')).toBe('8');
    expect(container.textContent).toContain('4·2 + 0·3 = 8');
    expect(container.textContent).toMatch(/‖u‖ = 4/);
    expect(container.textContent).toMatch(/góc nhọn/);
    // độ dài hình chiếu có dấu của v lên u: 8 / 4 = 2
    expect(thuocTinh(container, 'data-chieu')).toBe('2');
  });
  it('vuông góc khi tích vô hướng bằng 0', () => {
    const { container } = render(<TichVoHuong u={[2, 1]} v={[-1, 2]} />);
    expect(thuocTinh(container, 'data-tvh')).toBe('0');
    expect(container.textContent).toMatch(/vuông góc/);
    expect(container.textContent).toMatch(/90°/);
  });
  it('góc tù: hình chiếu có dấu âm', () => {
    const { container } = render(<TichVoHuong u={[2, 0]} v={[-1, 1]} />);
    expect(thuocTinh(container, 'data-tvh')).toBe('-2');
    expect(thuocTinh(container, 'data-chieu')).toBe('-1');
    expect(container.textContent).toMatch(/góc tù/);
    expect(container.textContent).toMatch(/135°/);
  });
  it('kéo đầu v bằng bàn phím thì số liệu cập nhật', () => {
    const { container } = render(<TichVoHuong u={[4, 0]} v={[2, 3]} />);
    fireEvent.keyDown(screen.getByRole('slider', { name: /Đầu vectơ v/ }), { key: 'ArrowRight' });
    expect(thuocTinh(container, 'data-tvh')).toBe('10');
  });
  it('Cauchy–Schwarz: |u·v| ≤ ‖u‖‖v‖, dấu bằng khi cùng phương', () => {
    const { container } = render(<TichVoHuong u={[1, 2]} v={[2, 4]} />);
    expect(container.textContent).toMatch(/cùng phương/);
    expect(thuocTinh(container, 'data-ti-so-cs')).toBe('1');
  });
  it('vectơ không: góc không xác định', () => {
    const { container } = render(<TichVoHuong u={[0, 0]} v={[2, 4]} />);
    expect(container.textContent).toMatch(/không xác định/);
  });
});
