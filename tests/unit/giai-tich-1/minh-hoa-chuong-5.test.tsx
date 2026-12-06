// @vitest-environment jsdom
/** Test cho minh hoạ chương 5 (tích phân) của Giải tích 1 (viết trước mã). */
import { describe, expect, it, afterEach } from 'vitest';
import { render, fireEvent, screen, cleanup } from '@testing-library/preact';
import HoNguyenHam from '../../../src/components/tuong-tac/giai-tich-1/HoNguyenHam';
import DoiBien from '../../../src/components/tuong-tac/giai-tich-1/DoiBien';
import TongDarboux from '../../../src/components/tuong-tac/giai-tich-1/TongDarboux';
import HamTichLuy from '../../../src/components/tuong-tac/giai-tich-1/HamTichLuy';
import TronXoay from '../../../src/components/tuong-tac/giai-tich-1/TronXoay';
import TichPhanSuyRong from '../../../src/components/tuong-tac/giai-tich-1/TichPhanSuyRong';

afterEach(() => cleanup());

const setSlider = (name: RegExp, v: number) =>
  fireEvent.input(screen.getByRole('slider', { name }), { target: { value: String(v) } });
const chon = (name: RegExp, v: string) => fireEvent.change(screen.getByRole('combobox', { name }), { target: { value: v } });

describe('HoNguyenHam', () => {
  it('x² tại x = 1,5: hệ số góc tiếp tuyến bằng f(x) = 2,25, không đổi khi đổi C', () => {
    render(<HoNguyenHam preset="x2" />);
    setSlider(/^Điểm x/, 1.5);
    expect(screen.getByText(/f\(x\) = 2,25(?!\d)/)).toBeTruthy();
    expect(screen.getByText(/Hệ số góc tiếp tuyến ≈ 2,25(?!\d)/)).toBeTruthy();
    setSlider(/^Hằng số C/, 2);
    expect(screen.getByText(/F\(x\) \+ C = 3,125(?!\d)/)).toBeTruthy();
    expect(screen.getByText(/Hệ số góc tiếp tuyến ≈ 2,25(?!\d)/)).toBeTruthy();
  });
  it('1/x có hai hằng số độc lập cho x < 0 và x > 0', () => {
    render(<HoNguyenHam preset="nghich-dao" />);
    expect(screen.getByRole('slider', { name: /C₁/ })).toBeTruthy();
    expect(screen.getByRole('slider', { name: /C₂/ })).toBeTruthy();
  });
});

describe('DoiBien', () => {
  it('2t cos t², β = √(π/2): hai tích phân cùng bằng 1', () => {
    render(<DoiBien preset="cos-t2" />);
    expect(screen.getByText(/∫ theo t ≈ 1(?![\d,])/)).toBeTruthy();
    expect(screen.getByText(/∫ theo u ≈ 1(?![\d,])/)).toBeTruthy();
  });
  it('u = cos t giảm: cận của u đi từ 1 xuống 0', () => {
    render(<DoiBien preset="cos-giam" />);
    expect(screen.getByText(/u chạy từ 1 tới 0(?![\d,])/)).toBeTruthy();
    expect(screen.getByText(/∫ theo t ≈ 0,3333/)).toBeTruthy();
  });
});

describe('TongDarboux', () => {
  it('x² trên [0; 2], n = 4: L = 1,75, U = 3,75, U − L = 2', () => {
    render(<TongDarboux preset="x2" />);
    setSlider(/^Số đoạn n/, 4);
    expect(screen.getByText(/L\(P\) = 1,75(?!\d)/)).toBeTruthy();
    expect(screen.getByText(/U\(P\) = 3,75(?!\d)/)).toBeTruthy();
    expect(screen.getByText(/U − L = 2(?![\d,])/)).toBeTruthy();
  });
  it('bật giá trị trung bình: x² trên [0; 2] có μ = 4/3, c ≈ 1,1547', () => {
    render(<TongDarboux preset="x2" />);
    fireEvent.click(screen.getByRole('checkbox', { name: /giá trị trung bình/i }));
    expect(screen.getByText(/μ ≈ 1,3333/)).toBeTruthy();
    expect(screen.getByText(/c ≈ 1,1547/)).toBeTruthy();
  });
});

describe('HamTichLuy', () => {
  it('sin, x = π: F(x) = 2 và F′(x) = f(x) = 0', () => {
    render(<HamTichLuy preset="sin" />);
    setSlider(/^Cận trên x/, Math.PI);
    expect(screen.getByText(/F\(x\) ≈ 2(?![\d,])/)).toBeTruthy();
    expect(screen.getByText(/f\(x\) ≈ 0(?![\d,])/)).toBeTruthy();
  });
  it('mật độ chuẩn: F(1,96) ≈ 0,975', () => {
    render(<HamTichLuy preset="chuan" />);
    setSlider(/^Cận trên x/, 1.96);
    expect(screen.getByText(/F\(x\) ≈ 0,975(?!\d)/)).toBeTruthy();
  });
});

describe('TronXoay', () => {
  it('√x trên [0; 4]: tổng đĩa đúng 8π ≈ 25,1327', () => {
    render(<TronXoay preset="can" />);
    expect(screen.getByText(/Tổng thể tích các đĩa ≈ 25,1327/)).toBeTruthy();
    expect(screen.getByText(/V = 8π ≈ 25,1327/)).toBeTruthy();
  });
  it('độ dài y = x², n = 1: dây cung √2 ≈ 1,4142, cung ≈ 1,4789', () => {
    render(<TronXoay preset="parabol" />);
    setSlider(/^Số đoạn chia n/, 1);
    expect(screen.getByText(/Độ dài gấp khúc ≈ 1,4142/)).toBeTruthy();
    expect(screen.getByText(/L = .* ≈ 1,4789/)).toBeTruthy();
  });
});

describe('TichPhanSuyRong', () => {
  it('loại 1, p = 2, b = 100: I(b) = 0,99, hội tụ về 1', () => {
    render(<TichPhanSuyRong preset="p-loai-1" />);
    setSlider(/^Số mũ p/, 2);
    setSlider(/^Cận b/, 2); // thanh trượt thang log: vị trí 2 ứng với b = 10²
    expect(screen.getByText(/I\(b\) ≈ 0,99(?!\d)/)).toBeTruthy();
    expect(screen.getByText(/Hội tụ, giới hạn 1(?![\d,])/)).toBeTruthy();
  });
  it('loại 1, p = 1: phân kỳ', () => {
    render(<TichPhanSuyRong preset="p-loai-1" />);
    setSlider(/^Số mũ p/, 1);
    expect(screen.getByText(/Phân kỳ/)).toBeTruthy();
  });
  it('đổi sang loại 2 thì thanh trượt là ε', () => {
    render(<TichPhanSuyRong preset="p-loai-1" />);
    chon(/^Tích phân/, 'p-loai-2');
    expect(screen.getByRole('slider', { name: /^Cận ε/ })).toBeTruthy();
  });
});
