// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/preact';
import DijkstraTungBuoc from '../../../src/components/tuong-tac/cau-truc-roi-rac/DijkstraTungBuoc';
import CayKhungNhoNhat from '../../../src/components/tuong-tac/cau-truc-roi-rac/CayKhungNhoNhat';
import ToMauDoThi from '../../../src/components/tuong-tac/cau-truc-roi-rac/ToMauDoThi';

afterEach(() => cleanup());

const doc = (id: string) => screen.getByTestId(id).textContent ?? '';
const nut = (ten: string | RegExp) => screen.getByRole('button', { name: ten });
const dinh = (t: string) => screen.getByRole('button', { name: `Đỉnh ${t}` });

describe('DijkstraTungBuoc', () => {
  const G = {
    dinh: ['A', 'B', 'C', 'D', 'E', 'F'],
    canh: [['A', 'B', 4], ['A', 'C', 2], ['B', 'D', 5], ['C', 'B', 1], ['C', 'D', 8], ['C', 'E', 10], ['D', 'E', 2], ['D', 'F', 6], ['E', 'F', 3]] as [string, string, number][],
    co_huong: true,
  };

  it('chạy từng bước: bảng nhãn thêm một dòng mỗi bước, đỉnh cố định theo thứ tự A, C, B, D, E, F', () => {
    render(<DijkstraTungBuoc {...G} />);
    expect(screen.queryAllByTestId('dong-buoc').length).toBe(0);
    fireEvent.click(nut('Bước sau'));
    fireEvent.click(nut('Bước sau'));
    expect(screen.getAllByTestId('dong-buoc').length).toBe(2);
    expect(doc('co-dinh')).toMatch(/A, C$/);
    fireEvent.click(nut('Chạy hết'));
    expect(doc('co-dinh')).toMatch(/A, C, B, D, E, F/);
    expect(doc('ket-qua')).toMatch(/F: 13 \(A → C → B → D → E → F\)/);
  });

  it('ô bảng ghi nhãn (khoảng cách, đỉnh trước); nhãn giảm được đánh dấu', () => {
    render(<DijkstraTungBuoc {...G} />);
    fireEvent.click(nut('Bước sau'));
    fireEvent.click(nut('Bước sau'));
    const dong = screen.getAllByTestId('dong-buoc')[1]!;
    expect(dong.textContent).toMatch(/\(3, C\)/);
    expect(dong.querySelector('.giam')).toBeTruthy();
  });

  it('đổi đỉnh nguồn thì chạy lại', () => {
    render(<DijkstraTungBuoc {...G} />);
    fireEvent.change(screen.getByLabelText(/đỉnh nguồn/i), { target: { value: '2' } });
    fireEvent.click(nut('Chạy hết'));
    expect(doc('ket-qua')).toMatch(/A: ∞/);
    expect(doc('ket-qua')).toMatch(/B: 1/);
  });

  it('bấm một cạnh rồi đổi trọng số: kết quả cập nhật, không nhận số âm', () => {
    render(<DijkstraTungBuoc {...G} />);
    fireEvent.click(screen.getByRole('button', { name: 'Cạnh C→B' }));
    const o = screen.getByLabelText(/trọng số C→B/i);
    fireEvent.input(o, { target: { value: '5' } });
    fireEvent.click(nut('Chạy hết'));
    expect(doc('ket-qua')).toMatch(/B: 4 \(A → B\)/);
    fireEvent.input(o, { target: { value: '-3' } });
    expect(screen.getByRole('alert').textContent).toMatch(/không âm/);
  });
});

describe('CayKhungNhoNhat', () => {
  const G = {
    dinh: ['a', 'b', 'c', 'd', 'e', 'f'],
    canh: [['a', 'b', 4], ['a', 'c', 2], ['b', 'c', 5], ['b', 'd', 10], ['c', 'e', 3], ['e', 'd', 4], ['d', 'f', 11], ['e', 'f', 9], ['c', 'd', 8]] as [string, string, number][],
  };

  it('Kruskal: duyệt cạnh theo trọng số, ghi nhận / loại, tổng 22', () => {
    render(<CayKhungNhoNhat {...G} />);
    fireEvent.click(nut('Chạy hết'));
    expect(doc('tong')).toMatch(/22/);
    expect(doc('nhat-ky')).toMatch(/b–c \(5\): loại/);
    expect(doc('nhat-ky')).toMatch(/a–c \(2\): nhận/);
  });

  it('Prim từ a: thêm lần lượt c, e, b, d, f; cùng tổng 22', () => {
    render(<CayKhungNhoNhat {...G} thuat_toan="prim" />);
    fireEvent.click(nut('Chạy hết'));
    expect(doc('tong')).toMatch(/22/);
    expect(doc('nhat-ky')).toMatch(/c.*e.*b.*d.*f/s);
  });

  it('từng bước: số cạnh đã nhận tăng dần', () => {
    render(<CayKhungNhoNhat {...G} />);
    fireEvent.click(nut('Bước sau'));
    fireEvent.click(nut('Bước sau'));
    expect(doc('tong')).toMatch(/2 cạnh.*5/);
  });
});

describe('ToMauDoThi', () => {
  const C5 = { dinh: ['1', '2', '3', '4', '5'], canh: [['1', '2'], ['2', '3'], ['3', '4'], ['4', '5'], ['5', '1']] as [string, string][] };

  it('bấm đỉnh để đổi màu; báo các cạnh cùng màu', () => {
    render(<ToMauDoThi {...C5} />);
    expect(doc('trang-thai')).toMatch(/chưa tô/i);
    fireEvent.click(dinh('1'));
    fireEvent.click(dinh('2'));
    expect(doc('trang-thai')).toMatch(/1–2/);
    fireEvent.click(dinh('2'));
    expect(doc('trang-thai')).not.toMatch(/1–2/);
  });

  it('tô tham lam / Welsh–Powell cho cách tô hợp lệ; nút sắc số cho χ(C5) = 3', () => {
    render(<ToMauDoThi {...C5} />);
    fireEvent.click(nut(/Welsh–Powell/));
    expect(doc('trang-thai')).toMatch(/hợp lệ.*3 màu/);
    fireEvent.click(nut(/sắc số/i));
    expect(doc('sac-so')).toMatch(/χ = 3/);
  });

  it('đếm giao cắt của cách vẽ và kiểm tra bất đẳng thức phẳng', () => {
    const K4 = { dinh: ['a', 'b', 'c', 'd'], canh: [['a', 'b'], ['a', 'c'], ['a', 'd'], ['b', 'c'], ['b', 'd'], ['c', 'd']] as [string, string][] };
    render(<ToMauDoThi {...K4} vi_tri={[[60, 60], [300, 60], [300, 220], [60, 220]]} />);
    expect(doc('giao-cat')).toMatch(/1 cặp cạnh cắt nhau/);
    expect(doc('bat-dang-thuc')).toMatch(/6 ≤ 3 · 4 − 6 = 6/);
  });

  it('K5 vi phạm bất đẳng thức nên không phẳng', () => {
    const K5 = { dinh: ['1', '2', '3', '4', '5'], canh: [['1', '2'], ['1', '3'], ['1', '4'], ['1', '5'], ['2', '3'], ['2', '4'], ['2', '5'], ['3', '4'], ['3', '5'], ['4', '5']] as [string, string][] };
    render(<ToMauDoThi {...K5} />);
    expect(doc('bat-dang-thuc')).toMatch(/10 > 9.*không phẳng/);
  });
});
