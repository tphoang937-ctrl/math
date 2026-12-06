// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/preact';
import LuongTuLuoi from '../../../src/components/tuong-tac/cau-truc-roi-rac/LuongTuLuoi';
import KiemTraSuyLuan from '../../../src/components/tuong-tac/cau-truc-roi-rac/KiemTraSuyLuan';
import MenhDeKeoTheo from '../../../src/components/tuong-tac/cau-truc-roi-rac/MenhDeKeoTheo';
import QuyNapDomino from '../../../src/components/tuong-tac/cau-truc-roi-rac/QuyNapDomino';

afterEach(() => cleanup());

const giaTri = (dang: string) => screen.getByRole('button', { name: new RegExp(`^${dang}`) }).textContent ?? '';

describe('LuongTuLuoi', () => {
  it('hiện chân trị của sáu dạng lượng từ cho preset x + y = 4', () => {
    render(<LuongTuLuoi preset="tong-bang-4" />);
    expect(giaTri('∀x∃y')).toMatch(/Đúng/);
    expect(giaTri('∃y∀x')).toMatch(/Sai/);
    expect(giaTri('∀x∀y')).toMatch(/Sai/);
  });

  it('bấm ô để bật/tắt P(x, y): bật hết thì ∀x∀y thành đúng', () => {
    render(<LuongTuLuoi preset="nho-hon-bang" />);
    expect(giaTri('∀x∀y')).toMatch(/Sai/);
    for (const [x, y] of [
      [2, 1],
      [3, 1],
      [3, 2],
    ]) {
      fireEvent.click(screen.getByRole('button', { name: `P(${x}, ${y})` }));
    }
    expect(giaTri('∀x∀y')).toMatch(/Đúng/);
  });

  it('chọn một dạng thì tô nhân chứng hoặc phản ví dụ', () => {
    const { container } = render(<LuongTuLuoi preset="nho-hon" />);
    fireEvent.click(screen.getByRole('button', { name: /^∀x∃y/ }));
    // x = 3 không có y nào: hàng x = 3 bị tô phản ví dụ
    expect(container.querySelectorAll('td.phan-vi-du').length).toBe(3);
    expect(screen.getByText(/x = 3/)).toBeTruthy();
  });
});

describe('KiemTraSuyLuan', () => {
  it('modus ponens hợp lệ', () => {
    render(<KiemTraSuyLuan tien_de={['p → q', 'p']} ket_luan="q" />);
    expect(screen.getByTestId('ket-qua-suy-luan').textContent).not.toMatch(/không/i);
  });

  it('khẳng định hậu kiện không hợp lệ, chỉ ra dòng phản ví dụ', () => {
    const { container } = render(<KiemTraSuyLuan tien_de={['p → q', 'q']} ket_luan="p" />);
    expect(screen.getByTestId('ket-qua-suy-luan').textContent).toMatch(/p = 0, q = 1/);
    expect(container.querySelectorAll('tr.khac').length).toBe(1);
  });

  it('sửa kết luận thì kết quả cập nhật; báo lỗi cú pháp', () => {
    render(<KiemTraSuyLuan tien_de={['p ∨ q', '¬p']} ket_luan="p" />);
    expect(screen.getByText(/không hợp lệ/i)).toBeTruthy();
    fireEvent.input(screen.getByLabelText(/kết luận/i), { target: { value: 'q' } });
    expect(screen.queryByText(/không hợp lệ/i)).toBeNull();
    fireEvent.input(screen.getByLabelText(/kết luận/i), { target: { value: 'q ∧' } });
    expect(document.querySelector('.tt-loi-diu')).toBeTruthy();
  });

  it('tiền đề mâu thuẫn: nói rõ không có dòng nào các tiền đề cùng đúng', () => {
    render(<KiemTraSuyLuan tien_de={['p', '¬p']} ket_luan="q" />);
    const t = screen.getByTestId('ket-qua-suy-luan').textContent ?? '';
    expect(t).toMatch(/hợp lệ/);
    expect(t).not.toMatch(/không hợp lệ/);
    expect(t).toMatch(/không có dòng nào/i);
    expect(t).not.toMatch(/tô xanh/);
  });

  it('có thể chỉ hiện các dòng mà mọi tiền đề cùng đúng', () => {
    const { container } = render(<KiemTraSuyLuan tien_de={['p → q', 'p']} ket_luan="q" />);
    expect(container.querySelectorAll('tbody tr').length).toBe(4);
    fireEvent.click(screen.getByLabelText(/chỉ hiện/i));
    expect(container.querySelectorAll('tbody tr').length).toBe(1);
  });
});

describe('MenhDeKeoTheo', () => {
  it('n chia hết cho 4 → n chẵn: mệnh đề đúng, mệnh đề đảo có phản ví dụ 2, 6, …', () => {
    render(<MenhDeKeoTheo p="chia-het-4" q="chan" N={12} />);
    expect(screen.getByTestId('goc').textContent).toMatch(/Đúng/);
    expect(screen.getByTestId('dao').textContent).toMatch(/2, 6, 10/);
    expect(screen.getByTestId('phan-dao').textContent).toMatch(/Đúng/);
  });

  it('đổi vị từ thì kết quả đổi', () => {
    render(<MenhDeKeoTheo p="chan" q="chia-het-4" N={12} />);
    expect(screen.getByTestId('goc').textContent).toMatch(/2, 6, 10/);
    fireEvent.change(screen.getByLabelText(/^q\(n\)/), { target: { value: 'binh-phuong-chan' } });
    expect(screen.getByTestId('goc').textContent).toMatch(/Đúng/);
  });
});

describe('QuyNapDomino', () => {
  it('đẩy từ n = 1 với 2^n > n²: chuỗi dừng vì P(2) sai', () => {
    render(<QuyNapDomino preset="hai-mu-n" bat_dau={1} den={8} />);
    fireEvent.click(screen.getByRole('button', { name: /đẩy/i }));
    expect(screen.getByTestId('thong-bao').textContent).toMatch(/P\(2\) sai/);
  });

  it('bắt đầu từ n₀ = 5 thì mọi quân tới 8 đều đổ', () => {
    const { container } = render(<QuyNapDomino preset="hai-mu-n" bat_dau={5} den={8} />);
    fireEvent.click(screen.getByRole('button', { name: /đẩy/i }));
    expect(container.querySelectorAll('.domino.do').length).toBe(4);
    expect(screen.getByTestId('thong-bao').textContent).toMatch(/đều đổ/);
  });

  it('bước cơ sở sai: không quân nào đổ', () => {
    const { container } = render(<QuyNapDomino preset="sai-co-so" den={6} />);
    fireEvent.click(screen.getByRole('button', { name: /đẩy/i }));
    expect(container.querySelectorAll('.domino.do').length).toBe(0);
    expect(screen.getByTestId('thong-bao').textContent).toMatch(/P\(1\) sai/);
  });
});

describe('sửa lỗi hiển thị', () => {
  it('QuyNapDomino: nhãn số không nằm trong phần tử bị xoay khi quân đổ', () => {
    const { container } = render(<QuyNapDomino preset="tong-n" den={5} />);
    fireEvent.click(screen.getByRole('button', { name: /đẩy/i }));
    expect(container.querySelectorAll('.domino.do').length).toBe(5);
    expect(container.querySelectorAll('.domino.do text').length).toBe(0);
  });

  it('KiemTraSuyLuan: không đặt ngoặc quanh tiền đề là biến đơn', () => {
    render(<KiemTraSuyLuan tien_de={['p → q', 'p']} ket_luan="q" />);
    expect(screen.getByTestId('ket-qua-suy-luan').textContent).toMatch(/\(p → q\) ∧ p → q là hằng đúng/);
  });
});
