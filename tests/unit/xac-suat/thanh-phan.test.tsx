// @vitest-environment jsdom
/** Test các minh hoạ tương tác của môn Xác suất thống kê (src/components/xac-suat). */
import { describe, expect, it, afterEach } from 'vitest';
import { render, fireEvent, screen, cleanup } from '@testing-library/preact';
import BonCachLayMau from '../../../src/components/xac-suat/BonCachLayMau';

afterEach(() => cleanup());

const readout = (c: HTMLElement) => c.querySelector('.tt-readout')!.textContent ?? '';

describe('BonCachLayMau', () => {
  it('đếm và liệt kê theo lựa chọn có thứ tự / có hoàn lại', () => {
    const { container } = render(<BonCachLayMau n={4} k={2} />);
    expect(readout(container)).toContain('6 cách');
    expect(container.querySelectorAll('.xs-bo').length).toBe(6);
    fireEvent.click(screen.getByLabelText('Có phân biệt thứ tự'));
    expect(readout(container)).toContain('12 cách');
    fireEvent.click(screen.getByLabelText('Có hoàn lại (được lặp)'));
    expect(readout(container)).toContain('16 cách');
    expect(container.querySelectorAll('.xs-bo').length).toBe(16);
  });
  it('k > n khi không hoàn lại thì không có cách nào', () => {
    const { container } = render(<BonCachLayMau n={2} k={3} />);
    expect(readout(container)).toContain('0 cách');
  });
});
