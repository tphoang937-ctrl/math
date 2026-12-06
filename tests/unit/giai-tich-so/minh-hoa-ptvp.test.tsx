// @vitest-environment jsdom
/** Test cho minh hoạ chương 6: Giải gần đúng PTVP thường (viết trước mã). */
import { describe, expect, it, afterEach } from 'vitest';
import { render, fireEvent, screen, cleanup } from '@testing-library/preact';
import EulerTruongHuong from '../../../src/components/tuong-tac/giai-tich-so/EulerTruongHuong';
import SoSanhODE from '../../../src/components/tuong-tac/giai-tich-so/SoSanhODE';
import MienOnDinh from '../../../src/components/tuong-tac/giai-tich-so/MienOnDinh';

afterEach(() => cleanup());
const hang = (c: Element) => c.querySelectorAll('tbody tr[data-hang]');
const q = (c: Element, k: string) => c.querySelector(`[data-ket-qua="${k}"]`)!.textContent!;

describe('EulerTruongHuong', () => {
  it('hiển thị k + 1 hàng trên bảng lặp và cập nhật khi bấm Bước tiếp / Làm lại', () => {
    const { container } = render(<EulerTruongHuong preset="exp" buoc={3} />);
    expect(hang(container)).toHaveLength(4);
    expect(hang(container)[0]!.textContent).toContain('0');
    fireEvent.click(screen.getByRole('button', { name: /bước tiếp/i }));
    expect(hang(container)).toHaveLength(5);
    fireEvent.click(screen.getByRole('button', { name: /làm lại/i }));
    expect(hang(container)).toHaveLength(1);
  });

  it('sai số của Euler cải tiến (Heun) nhỏ hơn Euler hiện tại cùng bước lưới', () => {
    const { container } = render(<EulerTruongHuong preset="exp" buoc={4} />);
    const errEuler = Number(q(container, 'sai-so-euler').replace(',', '.').replace('−', '-'));
    const errHeun = Number(q(container, 'sai-so-heun').replace(',', '.').replace('−', '-'));
    expect(errHeun).toBeLessThan(errEuler);
  });
});

describe('SoSanhODE', () => {
  it('ước lượng bậc hội tụ trên thang log: Euler ≈ 1, Heun ≈ 2, RK4 ≈ 4', () => {
    const { container } = render(<SoSanhODE preset="phan-thuc" buoc={3} />);
    const p = (k: string) => Number(q(container, k).replace(',', '.'));
    expect(p('bac-euler')).toBeGreaterThan(0.8);
    expect(p('bac-euler')).toBeLessThan(1.2);
    expect(p('bac-heun')).toBeGreaterThan(1.8);
    expect(p('bac-heun')).toBeLessThan(2.2);
    expect(p('bac-rk4')).toBeGreaterThan(3.7);
    expect(p('bac-rk4')).toBeLessThan(4.3);
  });

  it('bảng lặp hiển thị cột Euler, Heun, RK4 và nghiệm đúng', () => {
    const { container } = render(<SoSanhODE preset="phan-thuc" buoc={2} />);
    expect(hang(container)).toHaveLength(3);
  });
});

describe('MienOnDinh', () => {
  it('báo ổn định khi |hλ| nhỏ và mất ổn định cho Euler hiện khi hλ < −2', () => {
    const { container: on } = render(<MienOnDinh lambda={-2} h={0.5} />);
    expect(q(on, 'z-hlambda')).toContain('−1');
    expect(q(on, 'trang-thai-euler')).toMatch(/ổn định/i);
    expect(q(on, 'trang-thai-rk4')).toMatch(/ổn định/i);

    const { container: bung } = render(<MienOnDinh lambda={-10} h={0.25} />);
    expect(q(bung, 'z-hlambda')).toContain('−2,5');
    expect(q(bung, 'trang-thai-euler')).toMatch(/bùng nổ|mất ổn định/i);
    expect(q(bung, 'trang-thai-rk4')).toMatch(/ổn định/i);
    expect(q(bung, 'trang-thai-euler-an')).toMatch(/ổn định/i);
  });

  it('cả Euler hiện và RK4 đều mất ổn định khi hλ = −3, còn Euler ẩn vẫn ổn định', () => {
    const { container } = render(<MienOnDinh lambda={-10} h={0.3} />);
    expect(q(container, 'trang-thai-euler')).toMatch(/bùng nổ|mất ổn định/i);
    expect(q(container, 'trang-thai-rk4')).toMatch(/bùng nổ|mất ổn định/i);
    expect(q(container, 'trang-thai-euler-an')).toMatch(/ổn định/i);
  });

  it('tại biên hλ = −2, Euler hiện cho yₙ = (−1)ⁿ: dao động không tắt, không được báo "tắt dần"', () => {
    // λ = −10, h = 0,2: 10·0,2 trong dấu phẩy động có thể lệch 1 ulp khỏi −2.
    for (const [lam, h] of [
      [-4, 0.5],
      [-10, 0.2],
    ] as const) {
      const { container } = render(<MienOnDinh lambda={lam} h={h} />);
      const tt = q(container, 'trang-thai-euler');
      expect(tt).not.toMatch(/tắt dần/i);
      expect(tt).toMatch(/biên/i);
      cleanup();
    }
  });
});
