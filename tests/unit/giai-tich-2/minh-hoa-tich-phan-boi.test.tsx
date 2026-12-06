// @vitest-environment jsdom
/** Test cho minh hoạ chương Tích phân bội của Giải tích 2 (viết trước mã). */
import { describe, expect, it, afterEach } from 'vitest';
import { render, fireEvent, screen, cleanup } from '@testing-library/preact';
import TongRiemann2D from '../../../src/components/tuong-tac/giai-tich-2/TongRiemann2D';
import ThuTuTichPhan from '../../../src/components/tuong-tac/giai-tich-2/ThuTuTichPhan';
import BienDangLuoi from '../../../src/components/tuong-tac/giai-tich-2/BienDangLuoi';
import ChuanHoaGauss from '../../../src/components/tuong-tac/giai-tich-2/ChuanHoaGauss';
import LatCatVatThe from '../../../src/components/tuong-tac/giai-tich-2/LatCatVatThe';

afterEach(() => cleanup());

const readout = (c: Element) => c.querySelector('.tt-readout')?.textContent ?? '';
const setSlider = (name: RegExp, v: number) =>
  fireEvent.input(screen.getByRole('slider', { name }), { target: { value: String(v) } });

describe('TongRiemann2D', () => {
  it('f = xy trên [0; 2] × [0; 1]: điểm giữa cho đúng 1, điểm góc dưới trái với 8 × 8 ô cho 0,766', () => {
    const { container } = render(<TongRiemann2D mien="chu-nhat" bieu_thuc="x*y" />);
    setSlider(/số ô mỗi chiều/i, 8);
    expect(readout(container)).toMatch(/S ≈ 1\b/);
    expect(readout(container)).toMatch(/tích phân ≈ 1\b/);
    fireEvent.change(screen.getByLabelText('Điểm mẫu'), { target: { value: 'goc' } });
    expect(readout(container)).toMatch(/S ≈ 0,766\b/);
  });
  it('chế độ khối lượng: tam giác mật độ 1 có trọng tâm (0,667; 0,333)', () => {
    const { container } = render(<TongRiemann2D mien="tam-giac" bieu_thuc="1" che_do="khoi-luong" />);
    expect(readout(container)).toMatch(/trọng tâm \(0,667; 0,333\)/);
    expect(readout(container)).toMatch(/m ≈ 0,5\b/);
  });
  it('vẽ một cột cho mỗi ô có điểm mẫu trong miền', () => {
    const { container } = render(<TongRiemann2D mien="chu-nhat" bieu_thuc="x*y" n={5} />);
    expect(container.querySelectorAll('[data-cot]').length).toBe(25);
  });
});

describe('ThuTuTichPhan', () => {
  it('miền x² ≤ y ≤ x, f = 1: lát dọc x = 0,5 có y từ 0,25 tới 0,5; lát ngang y = 0,25 có x từ 0,25 tới 0,5', () => {
    const { container } = render(<ThuTuTichPhan mien="parabol" bieu_thuc="1" />);
    setSlider(/vị trí lát/i, 0.5);
    expect(readout(container)).toMatch(/y chạy từ 0,25 tới 0,5/);
    expect(readout(container)).toMatch(/A\(0,5\) ≈ 0,25\b/);
    expect(readout(container)).toMatch(/toàn miền ≈ 0,167\b/);
    fireEvent.change(screen.getByLabelText('Thứ tự'), { target: { value: 'dx-dy' } });
    setSlider(/vị trí lát/i, 0.25);
    expect(readout(container)).toMatch(/x chạy từ 0,25 tới 0,5/);
    expect(readout(container)).toMatch(/toàn miền ≈ 0,167\b/);
  });
});

describe('BienDangLuoi', () => {
  it('phép tuyến tính: ảnh mọi ô có diện tích gấp đúng |J| = 3 lần', () => {
    const { container } = render(<BienDangLuoi phep="tuyen-tinh" />);
    expect(readout(container)).toMatch(/\|J\| = 3\b/);
    expect(readout(container)).toMatch(/tỉ số ≈ 1\b/);
  });
  it('toạ độ cực, ô [1; 1,1] × [0; 0,1]: ảnh có diện tích 0,0105, |J| Δr Δφ = 0,01', () => {
    const { container } = render(<BienDangLuoi phep="cuc" o={[1, 0]} kich={0.1} />);
    expect(readout(container)).toMatch(/ảnh ≈ 0,0105\b/);
    expect(readout(container)).toMatch(/= 0,01\b/);
    expect(readout(container)).toMatch(/tỉ số ≈ 1,05\b/);
  });
});

describe('ChuanHoaGauss', () => {
  it('R = 1: hình tròn π(1 − e⁻¹) ≈ 1,9859, hình vuông ≈ 2,231 kẹp giữa', () => {
    const { container } = render(<ChuanHoaGauss R={1} />);
    expect(readout(container)).toMatch(/hình tròn bán kính R: ≈ 1,9859/);
    expect(readout(container)).toMatch(/hình vuông \[−R; R\]²: ≈ 2,231/);
    setSlider(/^R/, 4);
    expect(readout(container)).toMatch(/hình tròn bán kính R: ≈ 3,1416/);
    expect(readout(container)).toMatch(/hình vuông \[−R; R\]²: ≈ 3,1416/);
  });
});

describe('LatCatVatThe', () => {
  it('hai mặt nón r ≤ z ≤ 6 − r, ρ = 1: lát z = 3 bán kính 3, nửa dưới chiếm 50% thể tích 18π', () => {
    const { container } = render(<LatCatVatThe vat_the="hai-non" mat_do="mot" />);
    setSlider(/cao độ z/i, 3);
    expect(readout(container)).toMatch(/bán kính 3\b/);
    expect(readout(container)).toMatch(/50%/);
    expect(readout(container)).toMatch(/≈ 56,549/);
  });
  it('cộng theo ống trụ: tới r = R thì đủ 100% khối lượng', () => {
    const { container } = render(<LatCatVatThe vat_the="hai-paraboloid" mat_do="r2" />);
    fireEvent.change(screen.getByLabelText('Cách cắt'), { target: { value: 'ong-r' } });
    setSlider(/bán kính ống r/i, 2);
    expect(readout(container)).toMatch(/100%/);
  });
});
