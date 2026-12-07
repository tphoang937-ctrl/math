// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/preact';
import BangDuLieu from '../../../src/components/tuong-tac/toan-cho-ml/BangDuLieu';
import PcaHaiGocNhin from '../../../src/components/tuong-tac/toan-cho-ml/PcaHaiGocNhin';

afterEach(() => cleanup());

const docJson = (c: Element, ten: string) => JSON.parse(c.querySelector(`[${ten}]`)!.getAttribute(ten)!);
const so = (c: Element, ten: string) => Number(c.querySelector(`[${ten}]`)!.getAttribute(ten));

const X5: [number, number][] = [
  [1, 1],
  [3, 3],
  [4, 3],
  [5, 5],
  [7, 3],
];

describe('BangDuLieu', () => {
  it('một đặc trưng hằng: báo tương quan và chuẩn hoá không xác định thay vì in số', () => {
    const hang: [number, number][] = [
      [2, 5],
      [2, 6],
      [2, 8],
    ];
    const { container } = render(<BangDuLieu diem={hang} />);
    expect(container.textContent).toMatch(/không xác định/);
    expect(container.querySelector('[data-r]')!.textContent).not.toMatch(/pmatrix/);
    fireEvent.change(screen.getByLabelText(/Dạng dữ liệu/), { target: { value: 'chuan-hoa' } });
    expect(container.textContent).toMatch(/độ lệch chuẩn bằng 0/);
  });
  it('dữ liệu gốc: bảng có đủ hàng, vectơ trung bình và S đúng', () => {
    const { container } = render(<BangDuLieu diem={X5} />);
    expect(container.querySelectorAll('tbody tr').length).toBe(5);
    expect(docJson(container, 'data-tb')).toEqual([4, 3]);
    const S = docJson(container, 'data-s');
    expect(S[0][0]).toBeCloseTo(5);
    expect(S[0][1]).toBeCloseTo(2);
    expect(S[1][1]).toBeCloseTo(2);
  });
  it('định tâm: trung bình về 0, S và khoảng cách giữ nguyên, cosin thay đổi', () => {
    const { container } = render(<BangDuLieu diem={X5} />);
    const kc = so(container, 'data-kc');
    const cos = so(container, 'data-cos');
    fireEvent.change(screen.getByLabelText(/Dạng dữ liệu/), { target: { value: 'dinh-tam' } });
    const tb = docJson(container, 'data-tb');
    expect(Math.abs(tb[0]) + Math.abs(tb[1])).toBeLessThan(1e-12);
    expect(docJson(container, 'data-s')[0][1]).toBeCloseTo(2);
    expect(so(container, 'data-kc')).toBeCloseTo(kc);
    expect(so(container, 'data-cos')).not.toBeCloseTo(cos);
  });
  it('chuẩn hoá: S trở thành ma trận tương quan R (đường chéo 1)', () => {
    const { container } = render(<BangDuLieu diem={X5} />);
    const R = docJson(container, 'data-r');
    fireEvent.change(screen.getByLabelText(/Dạng dữ liệu/), { target: { value: 'chuan-hoa' } });
    const S = docJson(container, 'data-s');
    expect(S[0][0]).toBeCloseTo(1);
    expect(S[1][1]).toBeCloseTo(1);
    expect(S[0][1]).toBeCloseTo(R[0][1]);
  });
  it('chọn hai mẫu để so: khoảng cách giữa mẫu 1 và mẫu 4', () => {
    const { container } = render(<BangDuLieu diem={X5} />);
    fireEvent.click(screen.getByRole('button', { name: 'Mẫu 4' }));
    // đang chọn mẫu 1 và 2; bấm mẫu 4 thì bỏ mẫu được chọn sớm nhất (mẫu 1), còn mẫu 2 và 4
    expect(docJson(container, 'data-chon')).toEqual([1, 3]);
    expect(so(container, 'data-kc')).toBeCloseTo(Math.hypot(2, 2));
    fireEvent.click(screen.getByRole('button', { name: 'Mẫu 1' }));
    expect(docJson(container, 'data-chon')).toEqual([3, 0]);
    expect(so(container, 'data-kc')).toBeCloseTo(Math.hypot(4, 4));
  });
  it('kéo điểm ở dạng gốc thì trung bình đổi; ở dạng khác không có điểm kéo', () => {
    const { container } = render(<BangDuLieu diem={X5} />);
    fireEvent.keyDown(screen.getByRole('slider', { name: /Điểm của mẫu 1/ }), { key: 'ArrowRight' });
    expect(docJson(container, 'data-tb')[0]).toBeGreaterThan(4);
    fireEvent.change(screen.getByLabelText(/Dạng dữ liệu/), { target: { value: 'chuan-hoa' } });
    expect(screen.queryAllByRole('slider', { name: /Điểm của mẫu/ }).length).toBe(0);
  });
});

describe('PcaHaiGocNhin', () => {
  it('phương sai giữ lại + sai số tái tạo = tổng phương sai, với hướng bất kỳ', () => {
    const { container } = render(<PcaHaiGocNhin diem={X5} goc={30} />);
    expect(so(container, 'data-pv') + so(container, 'data-ss')).toBeCloseTo(7);
    expect(so(container, 'data-tong')).toBeCloseTo(7);
    fireEvent.input(screen.getByRole('slider', { name: /Góc của w/ }), { target: { value: '100' } });
    expect(so(container, 'data-pv') + so(container, 'data-ss')).toBeCloseTo(7);
  });
  it('nút đặt w theo PC1: phương sai đạt λ₁ = 6, sai số đạt λ₂ = 1', () => {
    const { container } = render(<PcaHaiGocNhin diem={X5} goc={90} />);
    expect(so(container, 'data-pv')).toBeLessThan(6);
    fireEvent.click(screen.getByRole('button', { name: /Đặt w theo PC1/ }));
    expect(so(container, 'data-pv')).toBeCloseTo(6, 3);
    expect(so(container, 'data-ss')).toBeCloseTo(1, 3);
  });
  it('đổi đơn vị đặc trưng 1 làm PC1 quay (PCA không bất biến theo thang đo)', () => {
    const { container } = render(<PcaHaiGocNhin diem={X5} />);
    const g0 = so(container, 'data-goc-pc1');
    fireEvent.input(screen.getByRole('slider', { name: /Đơn vị đặc trưng 1/ }), { target: { value: String(Math.log(4)) } });
    expect(Math.abs(so(container, 'data-goc-pc1') - g0)).toBeGreaterThan(10);
  });
  it('chuẩn hoá: tổng phương sai bằng số đặc trưng (2) và không phụ thuộc đơn vị', () => {
    const { container } = render(<PcaHaiGocNhin diem={X5} />);
    fireEvent.click(screen.getByLabelText(/Chuẩn hoá từng đặc trưng/));
    expect(so(container, 'data-tong')).toBeCloseTo(2);
    const g = so(container, 'data-goc-pc1');
    fireEvent.input(screen.getByRole('slider', { name: /Đơn vị đặc trưng 1/ }), { target: { value: String(Math.log(4)) } });
    expect(so(container, 'data-goc-pc1')).toBeCloseTo(g);
  });
  it('kéo một điểm thì λ₁ đổi', () => {
    const { container } = render(<PcaHaiGocNhin diem={X5} />);
    const l = so(container, 'data-lambda1');
    fireEvent.keyDown(screen.getByRole('slider', { name: /Điểm 5/ }), { key: 'ArrowUp' });
    expect(so(container, 'data-lambda1')).not.toBeCloseTo(l);
  });
});
