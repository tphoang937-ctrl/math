// @vitest-environment jsdom
/** Test cho minh hoạ chương 2 (viết trước mã). */
import { describe, expect, it, afterEach } from 'vitest';
import { render, fireEvent, screen, cleanup } from '@testing-library/preact';
import ChiaDoi from '../../../src/components/tuong-tac/giai-tich-so/ChiaDoi';
import LapDiemBatDong from '../../../src/components/tuong-tac/giai-tich-so/LapDiemBatDong';
import NewtonTiepTuyen from '../../../src/components/tuong-tac/giai-tich-so/NewtonTiepTuyen';
import SoSanhHoiTu from '../../../src/components/tuong-tac/giai-tich-so/SoSanhHoiTu';

afterEach(() => cleanup());
const hang = (c: Element) => c.querySelectorAll('tbody tr[data-hang]');
const q = (c: Element, k: string) => c.querySelector(`[data-ket-qua="${k}"]`)!.textContent!;

describe('ChiaDoi', () => {
  it('bảng lặp có một hàng mỗi bước, đúng các giá trị aₙ, bₙ, cₙ', () => {
    const { container } = render(<ChiaDoi preset="x2-2" buoc={3} />);
    expect(hang(container)).toHaveLength(4);
    expect(hang(container)[2]!.textContent).toContain('1,25');
    expect(hang(container)[2]!.textContent).toContain('1,375');
  });
  it('nút "Bước tiếp" thêm một hàng, "Làm lại" về bước 0', () => {
    const { container } = render(<ChiaDoi preset="x2-2" buoc={3} />);
    fireEvent.click(screen.getByRole('button', { name: /bước tiếp/i }));
    expect(hang(container)).toHaveLength(5);
    fireEvent.click(screen.getByRole('button', { name: /làm lại/i }));
    expect(hang(container)).toHaveLength(1);
  });
  it('so sánh cận sai số với sai số thật', () => {
    const { container } = render(<ChiaDoi preset="x2-2" buoc={3} />);
    expect(q(container, 'can-sai-so')).toBe('0,0625');
    expect(Number(q(container, 'sai-so-that').replace(',', '.'))).toBeLessThanOrEqual(0.0625);
  });
});

describe('LapDiemBatDong', () => {
  it('φ(x) = cos x hội tụ, bảng có k + 1 hàng', () => {
    const { container } = render(<LapDiemBatDong preset="cos" buoc={5} />);
    expect(hang(container)).toHaveLength(6);
    expect(q(container, 'ket-luan')).toMatch(/hội tụ/);
  });
  it('hàm lặp có |φ′(x*)| > 1 thì báo phân kỳ', () => {
    const { container } = render(<LapDiemBatDong preset="phan-ky" buoc={4} />);
    expect(q(container, 'ket-luan')).toMatch(/phân kỳ/);
  });
  it('hiện đánh giá hậu nghiệm khi biết q', () => {
    const { container } = render(<LapDiemBatDong preset="exp" buoc={3} />);
    expect(container.textContent).toMatch(/hậu nghiệm/);
  });
});

describe('NewtonTiepTuyen', () => {
  it('x² − 2 từ x₀ = 1: x₂ = 1,416667', () => {
    const { container } = render(<NewtonTiepTuyen preset="x2-2" buoc={3} />);
    expect(hang(container)).toHaveLength(4);
    expect(hang(container)[2]!.textContent).toContain('1,416667');
    expect(q(container, 'ket-luan')).toMatch(/hội tụ/);
  });
  it('x³ − 2x + 2 từ x₀ = 0: chu trình', () => {
    const { container } = render(<NewtonTiepTuyen preset="chu-trinh" buoc={6} />);
    expect(q(container, 'ket-luan')).toMatch(/chu trình/);
  });
  it('arctan x từ x₀ = 1,5: phân kỳ', () => {
    const { container } = render(<NewtonTiepTuyen preset="arctan" buoc={6} />);
    expect(q(container, 'ket-luan')).toMatch(/phân kỳ/);
  });
});

describe('SoSanhHoiTu', () => {
  it('ước lượng bậc hội tụ: chia đôi ≈ 1, cát tuyến ≈ 1,6, Newton ≈ 2', () => {
    const { container } = render(<SoSanhHoiTu />);
    const p = (k: string) => Number(q(container, k).replace(',', '.'));
    expect(p('bac-chia-doi')).toBeCloseTo(1, 0);
    expect(p('bac-cat-tuyen')).toBeGreaterThan(1.4);
    expect(p('bac-cat-tuyen')).toBeLessThan(1.8);
    expect(p('bac-newton')).toBeGreaterThan(1.8);
    expect(p('bac-newton')).toBeLessThan(2.2);
  });
});
