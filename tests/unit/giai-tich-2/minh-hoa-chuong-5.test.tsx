// @vitest-environment jsdom
/** Test cho minh hoạ chương 5 của Giải tích 2 (viết trước mã). */
import { describe, expect, it, afterEach } from 'vitest';
import { render, fireEvent, screen, cleanup } from '@testing-library/preact';
import TruongVecto from '../../../src/components/tuong-tac/giai-tich-2/TruongVecto';
import CongDocDuong from '../../../src/components/tuong-tac/giai-tich-2/CongDocDuong';
import GreenLuuSo from '../../../src/components/tuong-tac/giai-tich-2/GreenLuuSo';
import ThongLuongMat from '../../../src/components/tuong-tac/giai-tich-2/ThongLuongMat';

afterEach(() => cleanup());

const readout = (c: Element) => c.querySelector('.tt-readout')?.textContent ?? '';
const setSlider = (name: RegExp, v: number) =>
  fireEvent.input(screen.getByRole('slider', { name }), { target: { value: String(v) } });
const chon = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });

describe('TruongVecto', () => {
  it('trường quay tại P(1; 0,5): F = (−0,5; 1), div ≈ 0, rot ≈ 2; đổi sang trường nguồn thì div ≈ 2', () => {
    const { container } = render(<TruongVecto preset="quay" diem={[1, 0.5]} />);
    expect(readout(container)).toMatch(/F\(P\) = \(−0,5; 1\)/);
    expect(readout(container)).toMatch(/div F\(P\) ≈ 0\b/);
    expect(readout(container)).toMatch(/rot F\(P\) ≈ 2\b/);
    chon('Trường', 'nguon');
    expect(readout(container)).toMatch(/div F\(P\) ≈ 2\b/);
    expect(readout(container)).toMatch(/rot F\(P\) ≈ 0\b/);
  });
  it('tô màu theo rot vẽ thêm lớp ô màu', () => {
    const { container } = render(<TruongVecto preset="cat" />);
    const truoc = container.querySelectorAll('rect.tv-o').length;
    chon('Tô màu', 'rot');
    expect(truoc).toBe(0);
    expect(container.querySelectorAll('rect.tv-o').length).toBeGreaterThan(50);
  });
});

describe('CongDocDuong', () => {
  it('trường gradient của xy trên parabol: công toàn đường = 4, đi nửa đường (tới (0; −1)) được 2', () => {
    const { container } = render(<CongDocDuong truong="gradient" duong="parabol" />);
    expect(readout(container)).toMatch(/cả đường: W ≈ 4\b/);
    setSlider(/tiến độ/i, 0.5);
    expect(readout(container)).toMatch(/W\(t\) ≈ 2\b/);
  });
  it('trường quay trên đường tròn r = 2: lưu số 8π ≈ 25,133', () => {
    const { container } = render(<CongDocDuong truong="quay" duong="tron" />);
    expect(readout(container)).toMatch(/cả đường: W ≈ 25,133/);
  });
});

describe('GreenLuuSo', () => {
  it('trường quay trên hình tròn đơn vị: lưu số và tích phân kép của rot đều ≈ 6,283, khớp', () => {
    const { container } = render(<GreenLuuSo truong="quay" mien="tron" />);
    expect(readout(container)).toMatch(/∮ P dx \+ Q dy ≈ 6,283/);
    expect(readout(container)).toMatch(/∬ \(Q_x − P_y\) dA ≈ 6,283/);
    expect(readout(container)).toMatch(/Hai vế khớp/);
  });
  it('xoáy điểm quanh gốc: hai vế không khớp (trường không xác định tại gốc)', () => {
    const { container } = render(<GreenLuuSo truong="xoay-diem" mien="tron" />);
    expect(readout(container)).toMatch(/không khớp/);
  });
  it('dạng thông lượng với trường nguồn: ∮ F·n ds = ∬ div F dA ≈ 6,283', () => {
    const { container } = render(<GreenLuuSo truong="nguon" mien="tron" />);
    chon('Dạng', 'thong-luong');
    expect(readout(container)).toMatch(/∮ F·n ds ≈ 6,283/);
    expect(readout(container)).toMatch(/∬ div F dA ≈ 6,283/);
  });
});

describe('ThongLuongMat', () => {
  it('đĩa đơn vị trong trường đều (0; 0; 1): thông lượng π cos θ, θ = 60° cho ≈ 1,571', () => {
    const { container } = render(<ThongLuongMat che_do="dia" truong="deu" />);
    setSlider(/góc θ/i, 60);
    expect(readout(container)).toMatch(/Thông lượng ≈ 1,571/);
  });
  it('Gauss trên hộp [0; 1] × [0; 2] × [0; 3] với F = (x², y², z²): hai vế ≈ 36', () => {
    const { container } = render(<ThongLuongMat che_do="gauss" truong="binh-phuong" mat="hop" />);
    expect(readout(container)).toMatch(/∯ F·n dS ≈ 36\b/);
    expect(readout(container)).toMatch(/∭ div F dV ≈ 36\b/);
  });
  it('Gauss trên mặt cầu bán kính 1 với trường nguồn: hai vế ≈ 4π ≈ 12,566', () => {
    const { container } = render(<ThongLuongMat che_do="gauss" truong="nguon" mat="cau" />);
    expect(readout(container)).toMatch(/∯ F·n dS ≈ 12,566/);
  });
  it('Stokes: đĩa nằm ngang bán kính 1, F = (−y, x, z): lưu số ≈ thông lượng của rot ≈ 6,283', () => {
    const { container } = render(<ThongLuongMat che_do="stokes" truong="quay" />);
    setSlider(/góc θ/i, 0);
    expect(readout(container)).toMatch(/∮ F·dr ≈ 6,283/);
    expect(readout(container)).toMatch(/∬ rot F·n dS ≈ 6,283/);
  });
});
