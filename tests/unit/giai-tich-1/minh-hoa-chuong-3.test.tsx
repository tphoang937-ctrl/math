// @vitest-environment jsdom
/** Test cho minh hoạ chương 3 của Giải tích 1 (viết trước mã). */
import { describe, expect, it, afterEach } from 'vitest';
import { render, fireEvent, screen, cleanup } from '@testing-library/preact';
import { compileFn } from '../../../src/lib/expr';
import VoCungBeTuongDuong from '../../../src/components/tuong-tac/giai-tich-1/VoCungBeTuongDuong';
import HamGhepThamSo from '../../../src/components/tuong-tac/giai-tich-1/HamGhepThamSo';
import ChiaDoi from '../../../src/components/tuong-tac/giai-tich-1/ChiaDoi';
import { CHIA_DOI_MAU } from '../../../src/components/tuong-tac/giai-tich-1/lib/gioi-han';

afterEach(() => cleanup());

const setSlider = (name: RegExp, v: number) =>
  fireEvent.input(screen.getByRole('slider', { name }), { target: { value: String(v) } });

describe('mẫu chia đôi', () => {
  for (const c of CHIA_DOI_MAU) {
    it(`${c.id}: đổi dấu trên đoạn và nghiệm ghi đúng`, () => {
      const f = compileFn(c.f);
      expect(f(c.a) * f(c.b)).toBeLessThan(0);
      expect(Math.abs(f(c.nghiem))).toBeLessThan(1e-9);
      expect(c.nghiem).toBeGreaterThan(c.a);
      expect(c.nghiem).toBeLessThan(c.b);
    });
  }
});

describe('VoCungBeTuongDuong', () => {
  it('sin x ~ x: tỉ số tiến về 1', () => {
    render(<VoCungBeTuongDuong preset="sin" />);
    expect(screen.getByText(/tương đương: α\/β → 1/)).toBeTruthy();
  });
  it('1 − cos x và x²: không tương đương', () => {
    render(<VoCungBeTuongDuong preset="1-cos-sai" />);
    expect(screen.getByText(/không tương đương/)).toBeTruthy();
  });
});

describe('HamGhepThamSo', () => {
  it('(x − 3)² / 2m + 1 (Thực chiến): m = 1 không liên tục, m = −0,5 liên tục và khả vi', () => {
    render(<HamGhepThamSo preset="binh-phuong-3" />);
    setSlider(/^m/, 1);
    expect(screen.getByText(/f không liên tục tại x = 3/)).toBeTruthy();
    setSlider(/^m/, -0.5);
    expect(screen.getByText(/f liên tục tại x = 3/)).toBeTruthy();
    fireEvent.click(screen.getByLabelText('Xét đạo hàm một phía'));
    expect(screen.getByText(/f khả vi tại x = 3, f′\(3\) = 0/)).toBeTruthy();
  });
  it('liên tục nhưng không khả vi khi hai nhánh lệch hệ số góc', () => {
    render(<HamGhepThamSo preset="goc" />);
    setSlider(/^m/, -1);
    fireEvent.click(screen.getByLabelText('Xét đạo hàm một phía'));
    expect(screen.getByText(/f liên tục tại x = 1/)).toBeTruthy();
    expect(screen.getByText(/f không khả vi tại x = 1/)).toBeTruthy();
    fireEvent.click(screen.getByText('Đặt m làm f khả vi'));
    expect(screen.getByText(/f khả vi tại x = 1, f′\(1\) = 2/)).toBeTruthy();
  });
});

describe('ChiaDoi', () => {
  it('x² − 2 trên [1; 2]: sau 2 bước nghiệm nằm trong [1,25; 1,5]', () => {
    render(<ChiaDoi preset="can-2" />);
    setSlider(/số bước/i, 2);
    expect(screen.getByText(/\[1,25; 1,5\]/)).toBeTruthy();
  });
});
