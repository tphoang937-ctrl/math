// @vitest-environment jsdom
/** Test cho minh hoạ chương 3 (viết trước mã). */
import { describe, expect, it, afterEach } from 'vitest';
import { render, fireEvent, screen, cleanup } from '@testing-library/preact';
import KhuGaussTru from '../../../src/components/tuong-tac/giai-tich-so/KhuGaussTru';
import KhuGaussTungBuoc from '../../../src/components/tuong-tac/giai-tich-so/KhuGaussTungBuoc';
import PhanTichLU from '../../../src/components/tuong-tac/giai-tich-so/PhanTichLU';
import NhieuSoDieuKien from '../../../src/components/tuong-tac/giai-tich-so/NhieuSoDieuKien';
import LapJacobiSeidel from '../../../src/components/tuong-tac/giai-tich-so/LapJacobiSeidel';

afterEach(() => cleanup());
const q = (c: Element, k: string) => c.querySelector(`[data-ket-qua="${k}"]`)!.textContent!;

describe('KhuGaussTru', () => {
  it('ε = 10⁻⁴, t = 3 chữ số: không chọn trụ cho x = 0 (sai hẳn), chọn trụ cho x = 1', () => {
    const { container } = render(<KhuGaussTru mu={4} t={3} />);
    expect(q(container, 'x-khong-tru')).toBe('0');
    expect(q(container, 'y-khong-tru')).toBe('1');
    expect(q(container, 'x-co-tru')).toBe('1');
    expect(q(container, 'he-so-nhan')).toBe('10000');
  });
  it('tăng số chữ số t thì không chọn trụ cũng đúng hơn', () => {
    const { container } = render(<KhuGaussTru mu={4} t={8} />);
    expect(Number(q(container, 'x-khong-tru').replace(',', '.'))).toBeCloseTo(1.0001, 3);
  });
  it('có hai thanh trượt (ε và t)', () => {
    render(<KhuGaussTru mu={4} t={3} />);
    expect(screen.getAllByRole('slider')).toHaveLength(2);
  });
});

describe('KhuGaussTungBuoc', () => {
  it('bảng có n hàng của ma trận bổ sung, ô trụ được đánh dấu', () => {
    const { container } = render(<KhuGaussTungBuoc preset="vi-du" tru="cot" buoc={0} />);
    expect(container.querySelectorAll('tbody tr[data-hang]')).toHaveLength(3);
    expect(container.querySelectorAll('[data-tru]')).toHaveLength(1);
    expect(container.querySelector('[data-tru]')!.textContent).toBe('−3');
  });
  it('chạy hết các bước thì hiện nghiệm', () => {
    const { container } = render(<KhuGaussTungBuoc preset="vi-du" tru="cot" buoc={0} />);
    const tiep = screen.getByRole('button', { name: /bước tiếp/i });
    fireEvent.click(tiep);
    fireEvent.click(tiep);
    fireEvent.click(tiep);
    expect(q(container, 'nghiem')).toContain('2');
    expect(q(container, 'nghiem')).toContain('−1');
  });
  it('trụ toàn phần: trụ đầu là phần tử lớn nhất cả ma trận, ghi đổi thứ tự ẩn', () => {
    const { container } = render(<KhuGaussTungBuoc preset="bon-an" tru="toan-phan" buoc={0} />);
    expect(container.querySelector('[data-tru]')!.textContent).toBe('8');
    fireEvent.click(screen.getByRole('button', { name: /bước tiếp/i }));
    expect(container.querySelectorAll('thead th')[0]!.textContent).toBe('x₄');
  });
});

describe('PhanTichLU', () => {
  it('bước 0 chưa điền ô nào; bước 1 điền u₁₁ kèm công thức', () => {
    const { container } = render(<PhanTichLU preset="de-thi" buoc={0} />);
    expect(container.querySelectorAll('[data-o-moi]')).toHaveLength(0);
    fireEvent.click(screen.getByRole('button', { name: /bước tiếp/i }));
    expect(container.querySelectorAll('[data-o-moi]')).toHaveLength(1);
    expect(q(container, 'cong-thuc')).toMatch(/u₁₁ = a₁₁ = 8/);
  });
  it('ô l₃₂ hiện đủ phép tính', () => {
    const { container } = render(<PhanTichLU preset="de-thi" buoc={8} />);
    expect(q(container, 'cong-thuc')).toMatch(/l₃₂/);
    expect(q(container, 'cong-thuc')).toMatch(/−0,33333/);
  });
  it('điền xong: định thức là tích đường chéo của U', () => {
    const { container } = render(<PhanTichLU preset="de-thi" buoc={9} />);
    expect(q(container, 'dinh-thuc')).toBe('312');
  });
  it('trụ bằng 0 thì báo phải đổi hàng (PA = LU)', () => {
    const { container } = render(<PhanTichLU preset="can-doi-hang" buoc={9} />);
    expect(container.textContent).toMatch(/đổi hàng/);
  });
});

describe('NhieuSoDieuKien', () => {
  it('hệ x + y = 2, x + 1,01y = 2,01: κ∞ = 404,01; nhiễu 0,01 ở vế phải đẩy nghiệm từ (1; 1) sang (0; 2)', () => {
    const { container } = render(<NhieuSoDieuKien delta={0.01} eta={0.01} />);
    expect(q(container, 'kappa')).toBe('404,01');
    expect(q(container, 'nghiem-nhieu')).toBe('(0; 2)');
    expect(q(container, 'khuech-dai')).toBe('201');
  });
  it('sai số tương đối của nghiệm không vượt quá κ nhân sai số tương đối của vế phải', () => {
    const { container } = render(<NhieuSoDieuKien delta={0.2} eta={-0.05} />);
    const so = (k: string) => Number(q(container, k).replace(',', '.').replace('−', '-'));
    expect(so('sai-so-ra')).toBeLessThanOrEqual(so('can-tren') + 1e-9);
  });
  it('hai đường vuông góc hơn thì κ nhỏ', () => {
    const { container } = render(<NhieuSoDieuKien delta={1} eta={0.01} />);
    expect(Number(q(container, 'kappa').replace(',', '.'))).toBeLessThan(10);
  });
});

describe('LapJacobiSeidel', () => {
  it('hệ chéo trội: bảng có k + 1 hàng, cả hai phương pháp hội tụ, ρ(Seidel) = ρ(Jacobi)²', () => {
    const { container } = render(<LapJacobiSeidel preset="cheo-troi" buoc={5} />);
    expect(container.querySelectorAll('tbody tr[data-hang]')).toHaveLength(6);
    expect(q(container, 'ket-luan-jacobi')).toMatch(/hội tụ/);
    expect(q(container, 'ket-luan-seidel')).toMatch(/hội tụ/);
    expect(q(container, 'rho-jacobi')).toBe('0,2887');
    expect(q(container, 'rho-seidel')).toBe('0,0833');
    expect(q(container, 'chuan-b')).toBe('0,3333');
  });
  it('hệ không chéo trội có ρ > 1: báo phân kỳ', () => {
    const { container } = render(<LapJacobiSeidel preset="phan-ky" buoc={4} />);
    expect(q(container, 'ket-luan-jacobi')).toMatch(/phân kỳ/);
    expect(q(container, 'ket-luan-seidel')).toMatch(/phân kỳ/);
  });
  it('nút bước tiếp thêm một hàng', () => {
    const { container } = render(<LapJacobiSeidel preset="cheo-troi" buoc={1} />);
    fireEvent.click(screen.getByRole('button', { name: /bước tiếp/i }));
    expect(container.querySelectorAll('tbody tr[data-hang]')).toHaveLength(3);
  });
});
