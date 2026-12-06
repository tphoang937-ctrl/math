// @vitest-environment jsdom
/** Rà soát chương Tích phân bội: các trường hợp biên của minh hoạ (viết trước khi sửa mã). */
import { describe, expect, it, afterEach } from 'vitest';
import { render, fireEvent, screen, cleanup } from '@testing-library/preact';
import TongRiemann2D from '../../../src/components/tuong-tac/giai-tich-2/TongRiemann2D';
import BienDangLuoi from '../../../src/components/tuong-tac/giai-tich-2/BienDangLuoi';
import LatCatVatThe from '../../../src/components/tuong-tac/giai-tich-2/LatCatVatThe';

afterEach(() => cleanup());

const readout = (c: Element) => c.querySelector('.tt-readout')?.textContent ?? '';
const setSlider = (name: RegExp, v: number) =>
  fireEvent.input(screen.getByRole('slider', { name }), { target: { value: String(v) } });

describe('LatCatVatThe: lát cắt suy biến', () => {
  it('đỉnh nón z = 0 thuộc vật thể: lát là một điểm, không phải lát rỗng', () => {
    const { container } = render(<LatCatVatThe vat_the="hai-non" mat_do="mot" />);
    setSlider(/cao độ z/i, 0);
    expect(readout(container)).not.toMatch(/lát rỗng/);
    expect(readout(container)).toMatch(/một điểm/);
  });
  it('đáy quả cầu z = −2: lát là một điểm', () => {
    const { container } = render(<LatCatVatThe vat_the="cau" mat_do="mot" />);
    setSlider(/cao độ z/i, -2);
    expect(readout(container)).not.toMatch(/lát rỗng/);
    expect(readout(container)).toMatch(/một điểm/);
  });
});

describe('BienDangLuoi: ô chạm r = 0 trong toạ độ cực', () => {
  it('chỉ cạnh r = 0 bị ép thành một điểm, ảnh của ô vẫn có diện tích dương', () => {
    const { container } = render(<BienDangLuoi phep="cuc" o={[0, 1]} kich={0.2} />);
    const t = readout(container);
    expect(t).not.toMatch(/ép bẹp" ô/);
    expect(t).toMatch(/cạnh r = 0/);
  });
});

describe('TongRiemann2D: sai số bằng 0 hiện là 0, không phải nhiễu dấu phẩy động', () => {
  it('f = xy + 1 trên [0; 2] × [0; 1], điểm mẫu tâm ô: tổng đúng bằng tích phân, sai số hiện ≈ 0', () => {
    const { container } = render(<TongRiemann2D mien="chu-nhat" bieu_thuc="x*y + 1" />);
    const t = readout(container);
    expect(t).not.toMatch(/e[−-]\d/);
    expect(t).toMatch(/\|S − I\| ≈ 0\b/);
  });
  it('chế độ khối lượng: sai số của tổng cũng không hiện dạng mũ', () => {
    const { container } = render(<TongRiemann2D mien="chu-nhat" bieu_thuc="x + y" che_do="khoi-luong" />);
    expect(readout(container)).not.toMatch(/e[−-]\d/);
  });
});
