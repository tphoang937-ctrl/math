// @vitest-environment jsdom
/** Test cho minh hoạ SaiSoDaoHamSo, BangRomberg, CauPhuongGauss (chương 5), viết trước mã. */
import { describe, expect, it, afterEach } from 'vitest';
import { render, fireEvent, cleanup, screen } from '@testing-library/preact';
import SaiSoDaoHamSo from '../../../src/components/tuong-tac/giai-tich-so/SaiSoDaoHamSo';
import BangRomberg from '../../../src/components/tuong-tac/giai-tich-so/BangRomberg';
import CauPhuongGauss from '../../../src/components/tuong-tac/giai-tich-so/CauPhuongGauss';

afterEach(() => cleanup());
const q = (c: Element, k: string) => c.querySelector(`[data-ket-qua="${k}"]`)!.textContent!;
const so = (s: string) => Number(s.replace('−', '-').replace(',', '.'));
const goHam = (c: Element, s: string) => fireEvent.input(c.querySelector('input[data-o="ham"]')!, { target: { value: s } });

describe('SaiSoDaoHamSo', () => {
  it('eˣ tại x = 1, h = 0,1: sai phân tiến 2,858842; trung tâm 2,722815', () => {
    const { container } = render(<SaiSoDaoHamSo preset="exp" mu_h={-1} />);
    expect(q(container, 'tien')).toBe('2,858842');
    expect(q(container, 'trung-tam')).toBe('2,722815');
  });
  it('vùng cắt cụt: độ dốc ≈ 1 (tiến) và ≈ 2 (trung tâm)', () => {
    const { container } = render(<SaiSoDaoHamSo preset="exp" />);
    expect(so(q(container, 'doc-tien'))).toBeCloseTo(1, 1);
    expect(so(q(container, 'doc-trung-tam'))).toBeCloseTo(2, 1);
  });
  it('giả lập máy 8 chữ số: h tốt nhất trên lưới gần h* lý thuyết (sai lệch dưới một bậc 10)', () => {
    const { container } = render(<SaiSoDaoHamSo preset="exp" chu_so={8} />);
    for (const loai of ['tien', 'trung-tam']) {
      const tot = so(q(container, `h-tot-${loai}`));
      const ly = so(q(container, `h-sao-${loai}`));
      expect(Math.abs(Math.log10(tot / ly))).toBeLessThan(1);
    }
    // h* tiến ≈ 2√(ε/M₂) với ε = 0,5·10⁻⁷·e, M₂ = e: khoảng 4,5·10⁻⁴
    expect(so(q(container, 'h-sao-tien'))).toBeGreaterThan(2e-4);
    expect(so(q(container, 'h-sao-tien'))).toBeLessThan(1e-3);
  });
  it('gõ dở: đồ thị giữ nguyên trong khung chờ, có lý do', () => {
    const { container } = render(<SaiSoDaoHamSo preset="exp" mu_h={-1} />);
    goHam(container, 'exp(');
    expect(q(container, 'tien')).toBe('2,858842');
    expect(container.querySelector('svg')!.closest('.tt-khung-cho')!.hasAttribute('data-dang-cho')).toBe(true);
    expect(container.querySelector('.tt-loi-diu')!.textContent).toMatch(/kết thúc/);
    goHam(container, 'x^2');
    expect(q(container, 'trung-tam')).toBe('2');
    expect(container.querySelectorAll('.tt-khung-cho[data-dang-cho]')).toHaveLength(0);
  });
});

describe('BangRomberg', () => {
  const o = (c: Element) => [...c.querySelectorAll('[data-o-romberg]')];
  it('∫₀¹ eˣ, 4 hàng, điền hết: 10 ô; R₀₀ = 1,859141; R₁₁ = 1,718861 (bằng Simpson n = 2)', () => {
    const { container } = render(<BangRomberg preset="exp" so_hang={4} buoc={10} />);
    expect(o(container)).toHaveLength(10);
    expect(container.querySelector('[data-o-romberg="0-0"]')!.textContent).toContain('1,859141');
    expect(container.querySelector('[data-o-romberg="1-1"]')!.textContent).toContain('1,718861');
  });
  it('số chữ số đúng tăng dọc đường chéo; R₃₃ đúng ít nhất 9 chữ số', () => {
    const { container } = render(<BangRomberg preset="exp" so_hang={4} buoc={10} />);
    const cs = (id: string) => Number(container.querySelector(`[data-o-romberg="${id}"]`)!.getAttribute('data-chu-so'));
    expect(cs('0-0')).toBeLessThan(cs('1-1'));
    expect(cs('1-1')).toBeLessThan(cs('2-2'));
    expect(cs('3-3')).toBeGreaterThanOrEqual(9);
  });
  it('điền từng ô theo hàng; nút Bước tiếp thêm một ô', () => {
    const { container } = render(<BangRomberg preset="exp" so_hang={4} buoc={3} />);
    expect(o(container)).toHaveLength(3);
    expect(container.querySelector('[data-o-romberg="1-1"]')).not.toBeNull();
    fireEvent.click(screen.getByText(/Bước tiếp/));
    expect(o(container)).toHaveLength(4);
    expect(container.querySelector('[data-o-romberg="2-0"]')).not.toBeNull();
  });
  it('gõ dở: bảng giữ nguyên trong khung chờ', () => {
    const { container } = render(<BangRomberg preset="exp" so_hang={4} buoc={10} />);
    goHam(container, 'exp(x');
    expect(o(container)).toHaveLength(10);
    expect(container.querySelector('table')!.closest('.tt-khung-cho')!.hasAttribute('data-dang-cho')).toBe(true);
    goHam(container, 'x^3');
    expect(container.querySelector('[data-o-romberg="1-1"]')!.textContent).toContain('0,25');
  });
});

describe('CauPhuongGauss', () => {
  it('nút ±1: trọng số 1; 1, bậc chính xác 1', () => {
    const { container } = render(<CauPhuongGauss x1={-1} x2={1} />);
    expect(q(container, 'trong-so')).toBe('1; 1');
    expect(q(container, 'bac')).toBe('1');
  });
  it('nút −1; 1/3: trọng số 0,5; 1,5, bậc 2', () => {
    const { container } = render(<CauPhuongGauss x1={-1} x2={1 / 3} />);
    expect(q(container, 'trong-so')).toBe('0,5; 1,5');
    expect(q(container, 'bac')).toBe('2');
  });
  it('bấm "Nút Gauss": bậc 3, ∫ eˣ ≈ 2,342696', () => {
    const { container } = render(<CauPhuongGauss x1={-0.8} x2={0.5} ham="exp" />);
    expect(q(container, 'bac')).toBe('1');
    fireEvent.click(screen.getByText(/Nút Gauss/));
    expect(q(container, 'bac')).toBe('3');
    expect(q(container, 'xap-xi')).toBe('2,342696');
  });
  it('bảng đơn thức đánh dấu đúng/sai cho x⁰…x⁵', () => {
    const { container } = render(<CauPhuongGauss x1={-1} x2={1} />);
    const dung = [...container.querySelectorAll('[data-don-thuc]')].map((h) => h.getAttribute('data-dung'));
    expect(dung).toEqual(['1', '1', '0', '1', '0', '1']);
  });
});
