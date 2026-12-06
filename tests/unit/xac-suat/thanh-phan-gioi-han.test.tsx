// @vitest-environment jsdom
/** Test các minh hoạ chương Các định lý giới hạn (phần luật số lớn và các dạng hội tụ). */
import { describe, expect, it, afterEach } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/preact';
import ChebyshevDuoi from '../../../src/components/tuong-tac/xac-suat/ChebyshevDuoi';
import QuyDaoTrungBinh from '../../../src/components/tuong-tac/xac-suat/QuyDaoTrungBinh';
import CacDangHoiTu from '../../../src/components/tuong-tac/xac-suat/CacDangHoiTu';
import { quyDaoTrungBinh, tiLeNgoaiDai } from '../../../src/components/tuong-tac/xac-suat/lib/gioi-han';
import { fmt } from '../../../src/lib/math/format';

afterEach(() => cleanup());
const readout = (c: Element) => c.querySelector('.tt-readout')!.textContent ?? '';
const chonTrong = (c: Element, i: number, gt: string) => fireEvent.change(c.querySelectorAll('select')[i], { target: { value: gt } });

describe('ChebyshevDuoi', () => {
  it('phân phối mũ, k = 2: đuôi thật e^(−3) so với cận 1/4', () => {
    const { container } = render(<ChebyshevDuoi phan_phoi="mu" k={2} />);
    expect(readout(container)).toContain(fmt(Math.exp(-3), 4));
    expect(readout(container)).toContain('0,25');
  });
  it('phân phối ba điểm ở k = 2 đạt dấu bằng', () => {
    const { container } = render(<ChebyshevDuoi phan_phoi="mu" k={2} />);
    chonTrong(container, 0, 'ba-diem');
    expect(readout(container)).toContain('dấu bằng');
  });
});

describe('QuyDaoTrungBinh', () => {
  it('tỉ lệ quỹ đạo ngoài dải khớp mô phỏng; cận Chebyshev σ²/(nε²)', () => {
    const { container } = render(<QuyDaoTrungBinh phan_phoi="mu" eps={0.2} so_quy_dao={20} n_max={500} hat_giong={4} />);
    const q = quyDaoTrungBinh(4, 'mu', 500, 20);
    expect(readout(container)).toContain(`${fmt(tiLeNgoaiDai(q, 1, 0.2, 500), 3)}`);
    expect(readout(container)).toContain('0,05');
    expect(container.querySelectorAll('polyline').length).toBeGreaterThanOrEqual(20);
  });
});

describe('CacDangHoiTu', () => {
  it('±n² với xác suất 1/(2n⁵): hội tụ bậc 2, không hội tụ bậc 3', () => {
    const a = render(<CacDangHoiTu vi_du="luy-thua" p={2} />);
    expect(readout(a.container)).toContain('hội tụ theo trung bình bậc 2');
    expect(readout(a.container)).not.toContain('không hội tụ theo trung bình');
    cleanup();
    const b = render(<CacDangHoiTu vi_du="luy-thua" p={3} />);
    expect(readout(b.container)).toContain('không hội tụ theo trung bình bậc 3');
  });
  it('cửa sổ trượt: ω = 0,3 rơi vào cửa sổ tại n = 1, 2, 5, 10, 20', () => {
    const { container } = render(<CacDangHoiTu vi_du="cua-so" omega={0.3} />);
    expect(readout(container)).toContain('1, 2, 5, 10, 20');
  });
  it('gai cao dần: ω = 0,3 thì X_n(ω) = 0 từ n = 4, nhưng E X_n = 1', () => {
    const { container } = render(<CacDangHoiTu vi_du="gai" omega={0.3} />);
    expect(readout(container)).toContain('n ≥ 4');
    expect(readout(container)).toContain('E(Xₙ) = 1 với mọi n');
  });
  it('gai cao dần với ω = 0 (ví dụ chuyển từ cửa sổ trượt sang khi ω đang là 0): không hiện Infinity', () => {
    const { container } = render(<CacDangHoiTu vi_du="gai" omega={0} />);
    expect(readout(container)).not.toContain('Infinity');
    expect(readout(container)).toContain('ω = 0,02');
  });
});
