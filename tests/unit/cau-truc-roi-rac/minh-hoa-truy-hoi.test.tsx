// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/preact';
import DayTruyHoi from '../../../src/components/tuong-tac/cau-truc-roi-rac/DayTruyHoi';
import NhanDaThuc from '../../../src/components/tuong-tac/cau-truc-roi-rac/NhanDaThuc';

afterEach(() => cleanup());

const nhap = (nhan: string, v: string) => fireEvent.input(screen.getByLabelText(nhan), { target: { value: v } });
const hang = () => screen.getAllByTestId('hang-day');
const texCua = (id: string) => screen.getByTestId(id).getAttribute('data-tex');

describe('DayTruyHoi', () => {
  it('mặc định Fibonacci: bảng tính lặp, công thức Binet khớp từng số hạng', () => {
    render(<DayTruyHoi />);
    expect(texCua('pt-dac-trung')).toBe('r^2 - r - 1 = 0');
    expect(texCua('cong-thuc-nghiem')).toContain('\\sqrt{5}');
    const ds = hang();
    expect(ds).toHaveLength(10);
    expect(ds[9]!.textContent).toMatch(/34/);
    expect(screen.getAllByTestId('khop').every((o) => o.getAttribute('data-khop') === 'true')).toBe(true);
  });

  it('nhập hệ số của nghiệm kép: (1 + n)3^n', () => {
    render(<DayTruyHoi c1={5} c2={-6} a0={1} a1={4} />);
    expect(texCua('cong-thuc-nghiem')).toBe('a_n = 2 \\cdot 3^n - 2^n');
    nhap('c₁', '6');
    nhap('c₂', '-9');
    nhap('a₁', '6');
    expect(texCua('cong-thuc-nghiem')).toBe('a_n = (1 + n) \\cdot 3^n');
    expect(screen.getByTestId('loai-nghiem').textContent).toMatch(/kép/);
    expect(hang()[3]!.textContent).toMatch(/108/); // a_3 = 4·27
  });

  it('chọn mẫu đổi cả hệ số và điều kiện đầu; c₂ = 0 là hệ thức bậc một', () => {
    render(<DayTruyHoi />);
    fireEvent.change(screen.getByLabelText('Mẫu'), { target: { value: 'phuc' } });
    expect(screen.getByTestId('loai-nghiem').textContent).toMatch(/phức/);
    nhap('c₂', '0');
    nhap('c₁', '2');
    nhap('a₀', '3');
    expect(texCua('cong-thuc-nghiem')).toBe('a_n = 3 \\cdot 2^n');
  });

  it('số số hạng chỉnh bằng thanh trượt', () => {
    render(<DayTruyHoi so_hang={6} />);
    expect(hang()).toHaveLength(6);
    fireEvent.input(screen.getByRole('slider'), { target: { value: '12' } });
    expect(hang()).toHaveLength(12);
  });
});

describe('NhanDaThuc', () => {
  it('đếm nghiệm bằng hệ số của tích và liệt kê đúng số nghiệm', () => {
    render(
      <NhanDaThuc
        bien={[
          { min: 0, max: 2 },
          { min: 1, max: 2 },
        ]}
        N={3}
      />,
    );
    expect(screen.getByTestId('so-nghiem').textContent).toMatch(/2/);
    expect(screen.getAllByTestId('nghiem').map((x) => x.textContent)).toEqual(['(1, 2)', '(2, 1)']);
    const hs = screen.getAllByTestId('he-so');
    expect(hs.find((h) => h.getAttribute('data-chon') === 'true')!.getAttribute('data-mu')).toBe('3');
  });

  it('mặc định ba biến không âm, N = 6: C(8, 2) = 28; đổi N cập nhật', () => {
    render(<NhanDaThuc />);
    expect(screen.getByTestId('so-nghiem').textContent).toMatch(/28/);
    fireEvent.input(screen.getByRole('slider'), { target: { value: '4' } });
    expect(screen.getByTestId('so-nghiem').textContent).toMatch(/15/);
  });

  it('sửa chặn trên của một biến (để trống là không chặn)', () => {
    render(<NhanDaThuc />);
    nhap('x₁ ≤', '2');
    // x1 ≤ 2: 28 − (số nghiệm có x1 ≥ 3) = 28 − C(5, 2) = 18
    expect(screen.getByTestId('so-nghiem').textContent).toMatch(/18/);
    nhap('x₁ ≤', '');
    expect(screen.getByTestId('so-nghiem').textContent).toMatch(/28/);
  });

  it('thêm và bớt biến', () => {
    render(<NhanDaThuc />);
    fireEvent.click(screen.getByRole('button', { name: 'Thêm biến' }));
    // 4 biến không âm, N = 6: C(9, 3) = 84
    expect(screen.getByTestId('so-nghiem').textContent).toMatch(/84/);
    fireEvent.click(screen.getByRole('button', { name: 'Bớt biến' }));
    fireEvent.click(screen.getByRole('button', { name: 'Bớt biến' }));
    // 2 biến: 7
    expect(screen.getByTestId('so-nghiem').textContent).toMatch(/\b7\b/);
  });
});
