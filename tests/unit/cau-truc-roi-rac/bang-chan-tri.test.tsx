// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/preact';
import BangChanTri from '../../../src/components/tuong-tac/cau-truc-roi-rac/BangChanTri';

afterEach(() => cleanup());

const bodyRows = (c: Element) => [...c.querySelectorAll('tbody tr')] as HTMLTableRowElement[];
const lastCells = (c: Element) => bodyRows(c).map((r) => r.lastElementChild!.textContent);

describe('BangChanTri', () => {
  it('tự sinh bảng chân trị cho biểu thức ban đầu', () => {
    const { container } = render(<BangChanTri bieu_thuc="p → q" />);
    expect(bodyRows(container)).toHaveLength(4);
    expect(lastCells(container)).toEqual(['1', '0', '1', '1']);
    expect(screen.getByText(/thoả được/i)).toBeTruthy();
  });

  it('có cột trung gian cho các biểu thức con', () => {
    const { container } = render(<BangChanTri bieu_thuc="(p ∧ q) ∨ r" />);
    const heads = [...container.querySelectorAll('thead th')].map((th) => th.textContent);
    expect(heads).toEqual(['p', 'q', 'r', 'p ∧ q', 'p ∧ q ∨ r']);
    expect(bodyRows(container)).toHaveLength(8);
  });

  it('gõ biểu thức mới thì bảng cập nhật; nhận ra hằng đúng/hằng sai', () => {
    const { container } = render(<BangChanTri bieu_thuc="p" />);
    fireEvent.input(screen.getByLabelText(/biểu thức/i), { target: { value: 'p ∧ ¬p' } });
    expect(lastCells(container)).toEqual(['0', '0']);
    expect(screen.getByText(/hằng sai/i)).toBeTruthy();
    fireEvent.input(screen.getByLabelText(/biểu thức/i), { target: { value: '(p ∧ (p → q)) → q' } });
    expect(screen.getByText(/hằng đúng/i)).toBeTruthy();
  });

  it('báo lỗi cú pháp mà không làm hỏng giao diện', () => {
    render(<BangChanTri bieu_thuc="p" />);
    fireEvent.input(screen.getByLabelText(/biểu thức/i), { target: { value: '(p ∧ q' } });
    expect(document.querySelector('.tt-loi-diu')!.textContent).toMatch(/ngoặc/);
  });

  it('giới hạn số biến để bảng không quá dài', () => {
    render(<BangChanTri bieu_thuc="p" />);
    fireEvent.input(screen.getByLabelText(/biểu thức/i), { target: { value: 'a∧b∧c∧d∧e∧f' } });
    expect(document.querySelector('.tt-loi-diu')!.textContent).toMatch(/tối đa 5 biến/i);
  });

  it('chế độ so sánh: hai vế cộng lại quá 5 biến thì cũng báo lỗi (không im lặng mất bảng)', () => {
    render(<BangChanTri bieu_thuc="p ∧ q ∧ r" so_sanh="s ∨ t ∨ u" />);
    expect(document.querySelector('.tt-loi-diu')!.textContent).toMatch(/tối đa 5 biến/i);
  });

  it('chế độ so sánh: tô các dòng khác nhau và kết luận', () => {
    const { container } = render(<BangChanTri bieu_thuc="p → q" so_sanh="q → p" />);
    const diff = container.querySelectorAll('tbody tr.khac');
    expect(diff).toHaveLength(2);
    expect(screen.getByText(/không tương đương/i)).toBeTruthy();
    fireEvent.input(screen.getByLabelText(/biểu thức thứ hai/i), { target: { value: '¬q → ¬p' } });
    expect(container.querySelectorAll('tbody tr.khac')).toHaveLength(0);
    expect(screen.getByText(/tương đương logic/i)).toBeTruthy();
  });

  it('kiểu Boole: hiện dạng tuyển và hội chính tắc, thứ tự dòng tăng', () => {
    const { container } = render(<BangChanTri bieu_thuc="x ⊕ y" kieu="boole" chinh_tac />);
    expect(bodyRows(container)[0]!.firstElementChild!.textContent).toBe('0');
    expect(screen.getByText("x'y + xy'")).toBeTruthy();
    expect(screen.getByText("(x + y)(x' + y')")).toBeTruthy();
  });

  it('nút gợi ý điền sẵn biểu thức', () => {
    const { container } = render(<BangChanTri bieu_thuc="p" goi_y={['p ∨ ¬p']} />);
    fireEvent.click(screen.getByRole('button', { name: 'p ∨ ¬p' }));
    expect(lastCells(container)).toEqual(['1', '1']);
  });
});
