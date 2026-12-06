// @vitest-environment jsdom
/** Test cho minh hoạ chương 6 (chuỗi) của Giải tích 1 (viết trước mã). */
import { describe, expect, it, afterEach } from 'vitest';
import { render, fireEvent, screen, cleanup } from '@testing-library/preact';
import TongRieng from '../../../src/components/tuong-tac/giai-tich-1/TongRieng';
import TieuChuanTichPhan from '../../../src/components/tuong-tac/giai-tich-1/TieuChuanTichPhan';
import TiSoCanSo from '../../../src/components/tuong-tac/giai-tich-1/TiSoCanSo';
import ChuoiDanDau from '../../../src/components/tuong-tac/giai-tich-1/ChuoiDanDau';
import MienHoiTu from '../../../src/components/tuong-tac/giai-tich-1/MienHoiTu';

afterEach(() => cleanup());

const setSlider = (name: RegExp, v: number) =>
  fireEvent.input(screen.getByRole('slider', { name }), { target: { value: String(v) } });
const chon = (name: RegExp, v: string) => fireEvent.change(screen.getByRole('combobox', { name }), { target: { value: v } });

describe('TongRieng', () => {
  it('Σ (1/2)ⁿ, N = 3: S₃ = 0,875, số hạng a₃ = 0,125, tổng 1', () => {
    render(<TongRieng preset="hinh-hoc" />);
    setSlider(/^Số số hạng N/, 3);
    expect(screen.getByText(/S_N = 0,875(?!\d)/)).toBeTruthy();
    expect(screen.getByText(/a_N = 0,125(?!\d)/)).toBeTruthy();
    expect(screen.getByText(/Hội tụ, tổng S = 1(?![\d,])/)).toBeTruthy();
  });
  it('điều hoà: báo phân kỳ', () => {
    render(<TongRieng preset="hinh-hoc" />);
    chon(/^Chuỗi/, 'dieu-hoa');
    expect(screen.getByText(/Phân kỳ/)).toBeTruthy();
  });
});

describe('TieuChuanTichPhan', () => {
  it('p = 2, N = 10: 0,9091 ≤ S_N ≈ 1,5498 ≤ 1,9', () => {
    render(<TieuChuanTichPhan />);
    setSlider(/^Số mũ p/, 2);
    setSlider(/^Số số hạng N/, 10);
    expect(screen.getByText(/S_N ≈ 1,5498/)).toBeTruthy();
    expect(screen.getByText(/∫ từ 1 tới N \+ 1 ≈ 0,9091/)).toBeTruthy();
    expect(screen.getByText(/1 \+ ∫ từ 1 tới N ≈ 1,9(?!\d)/)).toBeTruthy();
    expect(screen.getByText(/p > 1: chuỗi hội tụ/)).toBeTruthy();
  });
  it('p = 1: phân kỳ', () => {
    render(<TieuChuanTichPhan />);
    setSlider(/^Số mũ p/, 1);
    expect(screen.getByText(/p ≤ 1: chuỗi phân kỳ/)).toBeTruthy();
  });
});

describe('TiSoCanSo', () => {
  it('n²/20ⁿ tại n = 1: tỉ số 0,2, giới hạn 1/20 < 1 nên hội tụ', () => {
    render(<TiSoCanSo preset="n2-20n" />);
    setSlider(/^Chỉ số n/, 1);
    expect(screen.getByText(/aₙ₊₁\/aₙ ≈ 0,2(?!\d)/)).toBeTruthy();
    expect(screen.getByText(/L = 1\/20 < 1: hội tụ/)).toBeTruthy();
  });
  it('Σ 1/n: L = 1, tiêu chuẩn không kết luận', () => {
    render(<TiSoCanSo preset="dieu-hoa" />);
    expect(screen.getByText(/L = 1: tiêu chuẩn không kết luận/)).toBeTruthy();
  });
});

describe('ChuoiDanDau', () => {
  it('1 − 1/2 + 1/3 − 1/4, N = 4: S₄ ≈ 0,5833, sai số ≤ b₅ = 0,2', () => {
    render(<ChuoiDanDau preset="ln2" />);
    setSlider(/^Số số hạng N/, 4);
    expect(screen.getByText(/S_N ≈ 0,5833/)).toBeTruthy();
    expect(screen.getByText(/\|S − S_N\| ≤ b\(N \+ 1\) = 0,2(?!\d)/)).toBeTruthy();
    expect(screen.getByText(/bán hội tụ/)).toBeTruthy();
  });
  it('đổi thứ tự (Riemann) với đích T = 1,5: sau 400 số hạng tổng riêng gần 1,5', () => {
    render(<ChuoiDanDau preset="ln2" />);
    fireEvent.click(screen.getByRole('checkbox', { name: /đổi thứ tự/i }));
    setSlider(/^Tổng đích T/, 1.5);
    setSlider(/^Số số hạng N/, 400);
    expect(screen.getByText(/Tổng riêng sau khi đổi thứ tự ≈ 1,49|Tổng riêng sau khi đổi thứ tự ≈ 1,5/)).toBeTruthy();
  });
});

describe('MienHoiTu', () => {
  it('Σ (x + 1)ⁿ/(3ⁿn): R = 3, miền [−4; 2), tại x = 0,5 tổng riêng ≈ ln 2', () => {
    render(<MienHoiTu preset="tc-3" />);
    expect(screen.getByText(/R = 3(?![\d,])/)).toBeTruthy();
    expect(screen.getByText(/Miền hội tụ: \[−4; 2\)/)).toBeTruthy();
    setSlider(/^Số số hạng N/, 60);
    setSlider(/^Điểm x/, 0.5);
    expect(screen.getByText(/S_N\(x\) ≈ 0,6931/)).toBeTruthy();
    expect(screen.getByText(/x ở trong khoảng hội tụ/)).toBeTruthy();
  });
  it('chuỗi của eˣ: bán kính vô hạn, miền ℝ', () => {
    render(<MienHoiTu preset="tc-3" />);
    chon(/^Chuỗi/, 'mu');
    expect(screen.getByText(/R = \+∞/)).toBeTruthy();
    expect(screen.getByText(/Miền hội tụ: ℝ/)).toBeTruthy();
  });
  it('x ngoài khoảng hội tụ: báo phân kỳ', () => {
    render(<MienHoiTu preset="hinh-hoc" />);
    setSlider(/^Điểm x/, 1.5);
    expect(screen.getByText(/x ở ngoài khoảng hội tụ: chuỗi phân kỳ/)).toBeTruthy();
  });
});
