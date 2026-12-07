// @vitest-environment jsdom
/** Test cho minh hoạ chương 4 (nội suy), viết trước mã. */
import { describe, expect, it, afterEach } from 'vitest';
import { render, fireEvent, screen, cleanup } from '@testing-library/preact';
import NoiSuyLagrange from '../../../src/components/tuong-tac/giai-tich-so/NoiSuyLagrange';
import BangTySaiPhan from '../../../src/components/tuong-tac/giai-tich-so/BangTySaiPhan';
import HienTuongRunge from '../../../src/components/tuong-tac/giai-tich-so/HienTuongRunge';

afterEach(() => cleanup());
const q = (c: Element, k: string) => c.querySelector(`[data-ket-qua="${k}"]`)!.textContent!;
const so = (s: string) => Number(s.replace('−', '-').replace(',', '.'));

describe('NoiSuyLagrange', () => {
  it('ba mốc (−1; 0), (0; 2), (1; 0): P(x) = 2 − 2x²', () => {
    const { container } = render(<NoiSuyLagrange preset="parabol" />);
    expect(q(container, 'da-thuc')).toBe('P(x) = 2 − 2x²');
    expect(q(container, 'bac')).toBe('2');
  });
  it('mỗi mốc có một điểm kéo được (bàn phím) và kéo làm đổi đa thức', () => {
    const { container } = render(<NoiSuyLagrange preset="parabol" />);
    const diem = container.querySelectorAll('.tt-drag');
    expect(diem).toHaveLength(3);
    fireEvent.keyDown(diem[1]!, { key: 'ArrowUp', shiftKey: true });
    expect(q(container, 'da-thuc')).not.toBe('P(x) = 2 − 2x²');
  });
  it('bật "hiện yᵢ·ℓᵢ(x)" vẽ thêm một đường cho mỗi mốc', () => {
    const { container } = render(<NoiSuyLagrange preset="bon-moc" />);
    const truoc = container.querySelectorAll('[data-co-so]').length;
    fireEvent.click(screen.getByLabelText(/hiện từng số hạng/i));
    expect(truoc).toBe(0);
    expect(container.querySelectorAll('[data-co-so]')).toHaveLength(4);
  });
});

describe('BangTySaiPhan', () => {
  it('f = x⁴ − 3x² + 2 tại −1, 0, 1, 2: hệ số Newton 0, 2, −2, 2', () => {
    const { container } = render(<BangTySaiPhan preset="bac-bon" buoc={4} />);
    expect(q(container, 'he-so')).toBe('0; 2; −2; 2');
    const hang = container.querySelectorAll('tbody tr[data-hang]');
    expect(hang).toHaveLength(4);
    expect(hang[3]!.textContent).toContain('6');
  });
  it('mỗi bước thêm một mốc và một số hạng Newton (không tính lại các hệ số cũ)', () => {
    const { container } = render(<BangTySaiPhan preset="bac-bon" buoc={2} />);
    expect(q(container, 'he-so')).toBe('0; 2');
    fireEvent.click(screen.getByRole('button', { name: /bước tiếp/i }));
    expect(q(container, 'he-so')).toBe('0; 2; −2');
  });
});

describe('HienTuongRunge', () => {
  it('n = 10: sai số cực đại mốc đều ≈ 1,916, mốc Chebyshev ≈ 0,109', () => {
    const { container } = render(<HienTuongRunge n={10} />);
    expect(so(q(container, 'sai-so-deu'))).toBeCloseTo(1.916, 2);
    expect(so(q(container, 'sai-so-cheb'))).toBeCloseTo(0.109, 2);
  });
  it('hàm trơn sin(πx): cả hai loại mốc đều tốt', () => {
    const { container } = render(<HienTuongRunge ham="sin" n={10} />);
    expect(so(q(container, 'sai-so-deu'))).toBeLessThan(1e-4);
    expect(so(q(container, 'sai-so-cheb'))).toBeLessThan(1e-4);
  });
});

describe('SplineBacBa', () => {
  it('ba mốc (−1; 1), (0; 0), (1; 1): mômen 0; 3; 0', async () => {
    const { default: SplineBacBa } = await import('../../../src/components/tuong-tac/giai-tich-so/SplineBacBa');
    const { container } = render(<SplineBacBa preset="ba-moc" />);
    expect(q(container, 'mo-men')).toBe('0; 3; 0');
    expect(container.querySelectorAll('.tt-drag')).toHaveLength(3);
  });
  it('dữ liệu Runge 11 mốc: spline sai lệch ít hơn hẳn đa thức nội suy', async () => {
    const { default: SplineBacBa } = await import('../../../src/components/tuong-tac/giai-tich-so/SplineBacBa');
    const { container } = render(<SplineBacBa preset="runge" />);
    expect(so(q(container, 'sai-so-spline'))).toBeLessThan(0.05);
    expect(so(q(container, 'sai-so-da-thuc'))).toBeGreaterThan(1.5);
  });
  it('kéo một mốc làm đổi mômen', async () => {
    const { default: SplineBacBa } = await import('../../../src/components/tuong-tac/giai-tich-so/SplineBacBa');
    const { container } = render(<SplineBacBa preset="ba-moc" />);
    fireEvent.keyDown(container.querySelectorAll('.tt-drag')[1]!, { key: 'ArrowDown', shiftKey: true });
    expect(q(container, 'mo-men')).not.toBe('0; 3; 0');
  });
});

describe('CongThucThucNghiem', () => {
  it('đường thẳng qua 4 điểm: y = 1,5 + x, tổng bình phương 1', async () => {
    const { default: C } = await import('../../../src/components/tuong-tac/giai-tich-so/CongThucThucNghiem');
    const { container } = render(<C preset="don-gian" dang="tuyen-tinh" />);
    expect(q(container, 'cong-thuc')).toBe('y = 1,5 + 1x');
    expect(q(container, 'tong-binh-phuong')).toBe('1');
  });
  it('cà phê nguội: N = 25 + A·e^(Bt) với A ≈ 80,3005, B ≈ −0,0744', async () => {
    const { default: C } = await import('../../../src/components/tuong-tac/giai-tich-so/CongThucThucNghiem');
    const { container } = render(<C preset="ca-phe" dang="mu" />);
    expect(q(container, 'cong-thuc')).toContain('80,3005');
    expect(q(container, 'cong-thuc')).toContain('−0,0744');
  });
  it('kéo một điểm làm đổi tổng bình phương', async () => {
    const { default: C } = await import('../../../src/components/tuong-tac/giai-tich-so/CongThucThucNghiem');
    const { container } = render(<C preset="don-gian" dang="tuyen-tinh" />);
    fireEvent.keyDown(container.querySelectorAll('.tt-drag')[0]!, { key: 'ArrowUp', shiftKey: true });
    expect(q(container, 'tong-binh-phuong')).not.toBe('1');
  });
});

describe('id preset không mã hoá nguồn đề', () => {
  it('preset của BangTySaiPhan và SplineBacBa không dùng tên viết tắt của trường', async () => {
    const { default: SplineBacBa } = await import('../../../src/components/tuong-tac/giai-tich-so/SplineBacBa');
    for (const C of [BangTySaiPhan, SplineBacBa]) {
      const { container } = render(<C preset="umd" />);
      // id cũ không còn: rơi về preset mặc định, nhưng id mặc định cũng không được là 'umd'
      expect(container.innerHTML).not.toMatch(/value="umd"/);
      cleanup();
    }
  });
});
