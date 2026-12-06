// @vitest-environment jsdom
/** Test các minh hoạ chương Vectơ ngẫu nhiên (src/components/tuong-tac/xac-suat). */
import { describe, expect, it, afterEach } from 'vitest';
import { render, fireEvent, screen, cleanup } from '@testing-library/preact';
import BangDongThoi from '../../../src/components/tuong-tac/xac-suat/BangDongThoi';
import DamMayTuongQuan from '../../../src/components/tuong-tac/xac-suat/DamMayTuongQuan';
import { mauChuanHaiChieu, tuongQuanMau } from '../../../src/components/tuong-tac/xac-suat/lib/vecto';
import { fmt } from '../../../src/lib/math/format';

afterEach(() => cleanup());

const readout = (c: Element) => c.querySelector('.tt-readout')!.textContent ?? '';

describe('BangDongThoi', () => {
  it('bảng mẫu: biên, không độc lập, hiệp phương sai', () => {
    const { container } = render(<BangDongThoi />);
    expect(container.querySelectorAll('.xs-o-dt').length).toBe(6);
    expect(readout(container)).toContain('không độc lập');
    expect(readout(container)).toContain('cov(X, Y) = 0,04');
  });
  it('tăng một ô thì biên đổi; nút "Làm cho độc lập" đưa về bảng tích', () => {
    const { container } = render(<BangDongThoi />);
    fireEvent.click(screen.getByLabelText('Tăng P(X = 0, Y = 0)'));
    expect(container.textContent).toContain('0,4545');
    fireEvent.click(screen.getByText('Làm cho độc lập'));
    expect(readout(container)).toContain('X và Y độc lập');
    expect(readout(container)).toContain('cov(X, Y) = 0');
  });
});

describe('DamMayTuongQuan', () => {
  it('hệ số tương quan mẫu khớp mô phỏng có hạt giống', () => {
    const { container } = render(<DamMayTuongQuan rho={0.7} n={300} hat_giong={3} />);
    const r = tuongQuanMau(mauChuanHaiChieu(3, 0.7, 300));
    expect(readout(container)).toContain(`r = ${fmt(r, 3)}`);
    expect(container.querySelectorAll('circle').length).toBeGreaterThanOrEqual(300);
  });
  it('quan hệ phi tuyến: phụ thuộc nhưng gần như không tương quan', () => {
    const { container } = render(<DamMayTuongQuan rho={0.7} n={300} hat_giong={3} />);
    fireEvent.click(screen.getByLabelText('Quan hệ phi tuyến Y = X² + nhiễu'));
    expect(readout(container)).toContain('phi tuyến');
  });
});
