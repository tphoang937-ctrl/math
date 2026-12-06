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
    expect(document.querySelector('.tt-loi-diu')).toBeTruthy();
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

  describe('bật/tắt phần tử của X, Y', () => {
    const cap: [number, number][] = [[0, 0], [1, 1]]; // 3 chưa có mũi tên
    const ketLuan = () => screen.getByTestId('ket-luan-anh-xa').textContent!;

    it('mặc định bật hết: 3 chưa có ảnh; kết luận nêu tập đang xét', () => {
      render(<AnhXaMuiTen X={X} Y={Y} cap={cap} />);
      expect(ketLuan()).toMatch(/3 chưa có ảnh/);
      expect(ketLuan()).toMatch(/X = \{1, 2, 3\}, Y = \{a, b, c\}/);
    });

    it('tắt 3 thì không còn nhắc 3 và thành ánh xạ; bật lại thì quay về như cũ', () => {
      render(<AnhXaMuiTen X={X} Y={Y} cap={cap} />);
      fireEvent.click(screen.getByRole('checkbox', { name: 'X có phần tử 3' }));
      expect(ketLuan()).not.toMatch(/3/);
      expect(ketLuan()).toMatch(/X = \{1, 2\}/);
      expect(ketLuan()).toMatch(/Đây là một ánh xạ/);
      expect(ketLuan()).toMatch(/đơn ánh/);
      expect(ketLuan()).toMatch(/không toàn ánh.*c/);
      fireEvent.click(screen.getByRole('checkbox', { name: 'X có phần tử 3' }));
      expect(ketLuan()).toMatch(/3 chưa có ảnh/);
      expect(ketLuan()).toMatch(/chưa là ánh xạ/);
    });

    it('phần tử tắt bị bỏ khỏi S, ô S của nó bị khoá và không bấm vẽ mũi tên được', () => {
      render(<AnhXaMuiTen X={X} Y={Y} cap={cap} />);
      fireEvent.click(screen.getByRole('checkbox', { name: 'S chứa 3' }));
      fireEvent.click(screen.getByRole('checkbox', { name: 'X có phần tử 3' }));
      const o = screen.getByRole('checkbox', { name: 'S chứa 3' }) as HTMLInputElement;
      expect(o.checked).toBe(false);
      expect(o.disabled).toBe(true);
      // bấm 3 rồi bấm c: không thêm mũi tên
      fireEvent.click(screen.getByRole('button', { name: 'Phần tử 3 của X' }));
      fireEvent.click(screen.getByRole('button', { name: 'Phần tử c của Y' }));
      fireEvent.click(screen.getByRole('checkbox', { name: 'X có phần tử 3' }));
      expect(ketLuan()).toMatch(/3 chưa có ảnh/);
      // tắt c rồi nối 1 → c: không được
      fireEvent.click(screen.getByRole('checkbox', { name: 'Y có phần tử c' }));
      fireEvent.click(screen.getByRole('button', { name: 'Phần tử 1 của X' }));
      fireEvent.click(screen.getByRole('button', { name: 'Phần tử c của Y' }));
      fireEvent.click(screen.getByRole('checkbox', { name: 'Y có phần tử c' }));
      expect(ketLuan()).not.toMatch(/1 có 2 ảnh/);
    });

    it('tắt phần tử đang có mũi tên: mũi tên bị ẩn, bật lại thì hiện lại', () => {
      const { container } = render(<AnhXaMuiTen X={X} Y={Y} cap={[[0, 0], [0, 2], [1, 1], [2, 1]]} />);
      expect(container.querySelectorAll('line.mui-ten').length).toBe(4);
      expect(ketLuan()).toMatch(/1 có 2 ảnh/);
      fireEvent.click(screen.getByRole('checkbox', { name: 'Y có phần tử c' }));
      expect(container.querySelectorAll('line.mui-ten').length).toBe(3);
      expect(ketLuan()).toMatch(/Y = \{a, b\}/);
      expect(ketLuan()).toMatch(/Đây là một ánh xạ/);
      expect(ketLuan()).toMatch(/toàn ánh/);
      fireEvent.click(screen.getByRole('checkbox', { name: 'Y có phần tử c' }));
      expect(container.querySelectorAll('line.mui-ten').length).toBe(4);
      expect(ketLuan()).toMatch(/1 có 2 ảnh/);
    });

    it('T bỏ phần tử Y vừa tắt; tạo ảnh tính lại', () => {
      render(<AnhXaMuiTen X={X} Y={Y} cap={[[0, 0], [1, 2], [2, 2]]} />);
      fireEvent.click(screen.getByRole('checkbox', { name: 'T chứa c' }));
      expect(screen.getByTestId('nghich-anh').textContent).toMatch(/\{2, 3\}/);
      fireEvent.click(screen.getByRole('checkbox', { name: 'Y có phần tử c' }));
      expect((screen.getByRole('checkbox', { name: 'T chứa c' }) as HTMLInputElement).checked).toBe(false);
      expect(screen.getByTestId('nghich-anh').textContent).toMatch(/∅/);
    });

    it('X rỗng: ánh xạ rỗng, đơn ánh, nói rõ', () => {
      render(<AnhXaMuiTen X={X} Y={Y} cap={cap} />);
      for (const t of X) fireEvent.click(screen.getByRole('checkbox', { name: `X có phần tử ${t}` }));
      expect(ketLuan()).toMatch(/X = ∅/);
      expect(ketLuan()).toMatch(/ánh xạ rỗng/);
      expect(ketLuan()).toMatch(/đơn ánh/);
      expect(ketLuan()).toMatch(/không toàn ánh/);
    });

    it('hiện f(S), f⁻¹(T) cả khi chưa là ánh xạ, kèm ghi chú ảnh của quan hệ', () => {
      render(<AnhXaMuiTen X={X} Y={Y} cap={[[0, 0], [0, 1], [2, 2]]} />);
      fireEvent.click(screen.getByRole('checkbox', { name: 'S chứa 1' }));
      expect(screen.getByTestId('anh').textContent).toMatch(/\{a, b\}/);
      fireEvent.click(screen.getByRole('checkbox', { name: 'T chứa b' }));
      expect(screen.getByTestId('nghich-anh').textContent).toMatch(/\{1\}/);
      expect(screen.getByTestId('ghi-chu-quan-he').textContent).toMatch(/quan hệ/);
    });

    it('Về ban đầu bật lại mọi phần tử', () => {
      render(<AnhXaMuiTen X={X} Y={Y} cap={cap} />);
      fireEvent.click(screen.getByRole('checkbox', { name: 'X có phần tử 3' }));
      fireEvent.click(screen.getByRole('button', { name: 'Về ban đầu' }));
      expect((screen.getByRole('checkbox', { name: 'X có phần tử 3' }) as HTMLInputElement).checked).toBe(true);
      expect(ketLuan()).toMatch(/3 chưa có ảnh/);
    });
  });
});
