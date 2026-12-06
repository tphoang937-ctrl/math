// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/preact';
import VennTuongTac from '../../../src/components/tuong-tac/cau-truc-roi-rac/VennTuongTac';
import AnhXaMuiTen from '../../../src/components/tuong-tac/cau-truc-roi-rac/AnhXaMuiTen';

afterEach(() => cleanup());

const toMau = (c: Element, nhom = '') => [...c.querySelectorAll(`${nhom} [data-mien].to`)].map((e) => Number(e.getAttribute('data-mien'))).sort((a, b) => a - b);

describe('VennTuongTac', () => {
  it('tô đúng các vùng của biểu thức', () => {
    const { container } = render(<VennTuongTac bieu_thuc="A ∩ B" />);
    expect(toMau(container)).toEqual([6, 7]);
  });

  it('gõ biểu thức mới thì vùng tô đổi; báo lỗi cú pháp', () => {
    const { container } = render(<VennTuongTac bieu_thuc="A" so_tap={2} />);
    fireEvent.input(screen.getByLabelText(/biểu thức/i), { target: { value: 'A Δ B' } });
    expect(toMau(container)).toEqual([1, 2]);
    fireEvent.input(screen.getByLabelText(/biểu thức/i), { target: { value: 'A ∪' } });
    expect(screen.getByRole('alert')).toBeTruthy();
  });

  it('chế độ so sánh: báo bằng nhau hoặc chỉ ra vùng khác', () => {
    render(<VennTuongTac bieu_thuc="(A ∪ B)'" so_sanh="A' ∩ B'" />);
    expect(screen.getByTestId('ket-luan-venn').textContent).toMatch(/bằng nhau/);
    cleanup();
    render(<VennTuongTac bieu_thuc="A \ (B ∩ C)" so_sanh="(A \ B) ∩ (A \ C)" />);
    expect(screen.getByTestId('ket-luan-venn').textContent).toMatch(/khác nhau/);
    expect(screen.getByTestId('ket-luan-venn').textContent).toMatch(/A ∩ B ∩ C'/);
  });
});

describe('AnhXaMuiTen', () => {
  const X = ['1', '2', '3'];
  const Y = ['a', 'b', 'c'];

  it('nhận ra quan hệ chưa là ánh xạ', () => {
    render(<AnhXaMuiTen X={X} Y={Y} cap={[[0, 0], [0, 1], [2, 2]]} />);
    const t = screen.getByTestId('ket-luan-anh-xa').textContent!;
    expect(t).toMatch(/chưa là ánh xạ/i);
    expect(t).toMatch(/2 chưa có ảnh/);
    expect(t).toMatch(/1 có 2 ảnh/);
  });

  it('nối thêm mũi tên bằng cách bấm x rồi bấm y; phân loại song ánh', () => {
    render(<AnhXaMuiTen X={X} Y={Y} cap={[[0, 1], [2, 0]]} />);
    fireEvent.click(screen.getByRole('button', { name: 'Phần tử 2 của X' }));
    fireEvent.click(screen.getByRole('button', { name: 'Phần tử c của Y' }));
    expect(screen.getByTestId('ket-luan-anh-xa').textContent).toMatch(/song ánh/);
  });

  it('chỉ ra lý do không đơn ánh, không toàn ánh', () => {
    render(<AnhXaMuiTen X={X} Y={Y} cap={[[0, 0], [1, 0], [2, 1]]} />);
    const t = screen.getByTestId('ket-luan-anh-xa').textContent!;
    expect(t).toMatch(/không đơn ánh.*1.*2.*a/);
    expect(t).toMatch(/không toàn ánh.*c/);
  });

  it('bấm lại cùng một cặp thì bỏ mũi tên', () => {
    render(<AnhXaMuiTen X={['1']} Y={['a']} cap={[[0, 0]]} />);
    fireEvent.click(screen.getByRole('button', { name: 'Phần tử 1 của X' }));
    fireEvent.click(screen.getByRole('button', { name: 'Phần tử a của Y' }));
    expect(screen.getByTestId('ket-luan-anh-xa').textContent).toMatch(/chưa là ánh xạ/i);
  });

  it('chọn tập con để xem ảnh và nghịch ảnh', () => {
    render(<AnhXaMuiTen X={X} Y={Y} cap={[[0, 0], [1, 0], [2, 1]]} />);
    fireEvent.click(screen.getByRole('checkbox', { name: 'S chứa 1' }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'S chứa 2' }));
    expect(screen.getByTestId('anh').textContent).toMatch(/\{a\}/);
    fireEvent.click(screen.getByRole('checkbox', { name: 'T chứa c' }));
    expect(screen.getByTestId('nghich-anh').textContent).toMatch(/∅/);
  });
});
