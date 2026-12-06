// @vitest-environment jsdom
import { describe, expect, it, afterEach } from 'vitest';
import { render, fireEvent, screen, cleanup } from '@testing-library/preact';
import TimPhanViDu from '../../../src/components/tuong-tac/co-so-toan/TimPhanViDu';
import DominoQuyNap from '../../../src/components/tuong-tac/co-so-toan/DominoQuyNap';

afterEach(() => cleanup());
const readout = (c: Element) => c.querySelector('.tt-readout')!.textContent ?? '';

describe('TimPhanViDu', () => {
  it('nhiều trường hợp đúng chưa đủ; tìm thấy phản ví dụ thì bác bỏ', () => {
    const { container } = render(<TimPhanViDu gia_thuyet="euler" />);
    expect(readout(container)).toContain('chưa đủ');
    expect(container.querySelectorAll('.cst-the.cst-sai')).toHaveLength(0);
    fireEvent.click(screen.getByText('Tìm phản ví dụ'));
    expect(readout(container)).toContain('1681 = 41 · 41');
    expect(container.querySelectorAll('.cst-the.cst-sai')).toHaveLength(1);
  });
  it('giả thuyết chưa ai giải quyết', () => {
    const { container } = render(<TimPhanViDu gia_thuyet="goldbach" />);
    fireEvent.click(screen.getByText('Tìm phản ví dụ'));
    expect(readout(container)).toContain('chưa ai');
  });
});

describe('DominoQuyNap', () => {
  it('đủ hai bước: mọi quân đổ; bỏ bước cơ sở: không quân nào; gãy tại k: dừng sau k', () => {
    const { container } = render(<DominoQuyNap so_quan={10} />);
    const fallenCount = () => container.querySelectorAll('.cst-domino.cst-do').length;
    fireEvent.click(screen.getByText('Đổ ngay'));
    expect(fallenCount()).toBe(10);
    expect(readout(container)).toContain('mọi n');
    fireEvent.click(screen.getByLabelText('Bước cơ sở: P(1) đúng'));
    expect(fallenCount()).toBe(0);
    fireEvent.click(screen.getByLabelText('Bước cơ sở: P(1) đúng'));
    fireEvent.change(screen.getByLabelText('Bước quy nạp P(k) ⇒ P(k + 1)'), { target: { value: '3' } });
    expect(fallenCount()).toBe(3);
    expect(readout(container)).toContain('P(4)');
  });
  it('bảng kiểm công thức bằng số', () => {
    const { container } = render(<DominoQuyNap cong_thuc="tong-binh-phuong" />);
    expect(container.querySelectorAll('.cst-kiem tbody tr').length).toBeGreaterThanOrEqual(5);
    expect(container.querySelector('.cst-kiem')!.textContent).toContain('55');
  });
});
