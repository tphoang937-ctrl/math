// @vitest-environment jsdom
/** Test cho minh hoạ chương 2 của Giải tích 2 (viết trước mã). */
import { describe, expect, it, afterEach } from 'vitest';
import { render, fireEvent, screen, cleanup } from '@testing-library/preact';
import LatCatDaoHamRieng from '../../../src/components/tuong-tac/giai-tich-2/LatCatDaoHamRieng';
import MatPhangTiepXuc from '../../../src/components/tuong-tac/giai-tich-2/MatPhangTiepXuc';
import GradientDuongMuc from '../../../src/components/tuong-tac/giai-tich-2/GradientDuongMuc';
import DayChuyen from '../../../src/components/tuong-tac/giai-tich-2/DayChuyen';
import HamAn from '../../../src/components/tuong-tac/giai-tich-2/HamAn';
import XapXiTaylor from '../../../src/components/tuong-tac/giai-tich-2/XapXiTaylor';
import PhanLoaiDiemDung from '../../../src/components/tuong-tac/giai-tich-2/PhanLoaiDiemDung';

afterEach(() => cleanup());

const readout = (c: Element) => c.querySelector('.tt-readout')?.textContent ?? '';
const setSlider = (name: RegExp, v: number) =>
  fireEvent.input(screen.getByRole('slider', { name }), { target: { value: String(v) } });

describe('LatCatDaoHamRieng', () => {
  it('f = x²y tại (1; 2): ∂f/∂x ≈ 4, chuyển sang lát cắt x = 1 thì ∂f/∂y ≈ 1', () => {
    const { container } = render(<LatCatDaoHamRieng bieu_thuc="x^2*y" diem={[1, 2]} />);
    expect(readout(container)).toMatch(/∂f\/∂x\(1; 2\) ≈ 4/);
    fireEvent.change(screen.getByLabelText('Lát cắt'), { target: { value: 'y' } });
    expect(readout(container)).toMatch(/∂f\/∂y\(1; 2\) ≈ 1/);
  });
});

describe('MatPhangTiepXuc', () => {
  it('hàm khả vi: sai số tương đối nhỏ dần; hàm không khả vi tại gốc: dừng ở 0,5', () => {
    const { container } = render(<MatPhangTiepXuc preset="paraboloid" />);
    setSlider(/bán kính/i, -3);
    expect(readout(container)).toMatch(/≈ 0,001\b/);
    cleanup();
    const r2 = render(<MatPhangTiepXuc preset="khong-kha-vi" />);
    setSlider(/bán kính/i, -3);
    expect(readout(r2.container)).toMatch(/≈ 0,5\b/);
    expect(readout(r2.container)).toMatch(/không khả vi/);
  });
});

describe('GradientDuongMuc', () => {
  it('f = x² + 3y² tại (1; 1): hướng θ = 0 cho D_u f ≈ 2, ‖∇f‖ ≈ 6,325', () => {
    const { container } = render(<GradientDuongMuc bieu_thuc="x^2 + 3*y^2" diem={[1, 1]} />);
    setSlider(/góc θ/i, 0);
    expect(readout(container)).toMatch(/D_u f ≈ 2\b/);
    expect(readout(container)).toMatch(/‖∇f‖ ≈ 6,325/);
  });
});

describe('DayChuyen', () => {
  it('z = xy trên đường tròn đơn vị, t = 0: dz/dt ≈ 1 theo cả hai cách', () => {
    const { container } = render(<DayChuyen preset="xy-tron" />);
    setSlider(/^t/, 0);
    expect(readout(container)).toMatch(/dz\/dt ≈ 1\b/);
    expect(readout(container)).toMatch(/= 0 \+ 1/);
  });
});

describe('HamAn', () => {
  it("đường tròn đơn vị: tại (0,6; 0,8) y' = −0,75; tại (1; 0) báo F_y = 0", () => {
    const { container } = render(<HamAn preset="tron" diem={[0.6, 0.8]} />);
    expect(readout(container)).toMatch(/y' = −0,75/);
    cleanup();
    const r2 = render(<HamAn preset="tron" diem={[1, 0]} />);
    expect(readout(r2.container)).toMatch(/F_y = 0/);
  });
});

describe('XapXiTaylor', () => {
  it('e^(x+y) tại gốc: sai số bậc 2 nhỏ hơn bậc 1', () => {
    const { container } = render(<XapXiTaylor bieu_thuc="exp(x + y)" />);
    fireEvent.change(screen.getByLabelText('Bậc xấp xỉ'), { target: { value: '1' } });
    const e1 = Number(/sai số ≈ ([\d,]+)/.exec(readout(container))![1]!.replace(',', '.'));
    fireEvent.change(screen.getByLabelText('Bậc xấp xỉ'), { target: { value: '2' } });
    const e2 = Number(/sai số ≈ ([\d,]+)/.exec(readout(container))![1]!.replace(',', '.'));
    expect(e2).toBeLessThan(e1);
  });
});

describe('PhanLoaiDiemDung', () => {
  it('A = C = 1, B = 0: cực tiểu; đổi C = −1: yên ngựa; B = 1, A = C = 1: chưa kết luận', () => {
    const { container } = render(<PhanLoaiDiemDung A={1} B={0} C={1} />);
    expect(readout(container)).toMatch(/cực tiểu/);
    setSlider(/^C/, -1);
    expect(readout(container)).toMatch(/điểm yên ngựa/);
    setSlider(/^C/, 1);
    setSlider(/^B/, 1);
    expect(readout(container)).toMatch(/chưa kết luận/);
  });
});
