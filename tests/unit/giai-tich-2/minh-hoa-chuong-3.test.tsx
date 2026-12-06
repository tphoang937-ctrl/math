// @vitest-environment jsdom
/** Test cho minh hoạ chương 3 (Tối ưu) của Giải tích 2 (viết trước mã). */
import { describe, expect, it, afterEach } from 'vitest';
import { render, fireEvent, screen, cleanup } from '@testing-library/preact';
import HuongGiamGradient from '../../../src/components/tuong-tac/giai-tich-2/HuongGiamGradient';
import RangBuocTiepXuc from '../../../src/components/tuong-tac/giai-tich-2/RangBuocTiepXuc';
import GtlnTrenMien from '../../../src/components/tuong-tac/giai-tich-2/GtlnTrenMien';

afterEach(() => cleanup());

const readout = (c: Element) => c.querySelector('.tt-readout')?.textContent ?? '';
const setSlider = (name: RegExp, v: number) =>
  fireEvent.input(screen.getByRole('slider', { name }), { target: { value: String(v) } });

describe('HuongGiamGradient', () => {
  it('bát dẹt x² + 8y²: ngưỡng 2/λ_max = 0,125; η = 0,1 hội tụ, η = 0,13 phân kỳ', () => {
    const { container } = render(<HuongGiamGradient preset="bat-det" />);
    expect(readout(container)).toMatch(/2\/λ_max = 0,125/);
    setSlider(/số bước/i, 300);
    setSlider(/tốc độ học/i, Math.log10(0.1)); // thanh trượt thang log
    expect(readout(container)).toMatch(/Trạng thái: hội tụ/);
    setSlider(/tốc độ học/i, Math.log10(0.13));
    expect(readout(container)).toMatch(/Trạng thái: phân kỳ/);
  });

  it('hai hố: xuất phát bên phải thì về cực tiểu (1; 0)', () => {
    const { container } = render(<HuongGiamGradient preset="hai-ho" diem={[0.4, 1]} />);
    setSlider(/số bước/i, 300);
    expect(readout(container)).toMatch(/Trạng thái: hội tụ/);
    expect(readout(container)).toMatch(/x_k = \(1; 0\)/);
  });

  it('η vượt ngưỡng nhưng chưa văng xa sau 40 bước: không khuyên tăng tốc độ học mà khuyên giảm', () => {
    const { container } = render(<HuongGiamGradient preset="bat-det" />);
    setSlider(/tốc độ học/i, Math.log10(0.13));
    expect(readout(container)).not.toMatch(/Trạng thái: phân kỳ/);
    expect(readout(container)).not.toMatch(/tăng số bước hoặc tốc độ học/);
    expect(readout(container)).toMatch(/giảm tốc độ học/);
  });

  it('hai hố với η = 0,3 (quá ngưỡng 2/8 quanh cực tiểu): dãy dao động, khuyên giảm tốc độ học', () => {
    const { container } = render(<HuongGiamGradient preset="hai-ho" diem={[0.4, 1]} />);
    setSlider(/số bước/i, 300);
    setSlider(/tốc độ học/i, Math.log10(0.3));
    expect(readout(container)).not.toMatch(/Trạng thái: hội tụ/);
    expect(readout(container)).not.toMatch(/tăng số bước hoặc tốc độ học/);
    expect(readout(container)).toMatch(/giảm tốc độ học/);
  });

  it('thung lũng cong, η mặc định: bò chậm dọc đáy nhưng không bị coi là bước quá dài', () => {
    const { container } = render(<HuongGiamGradient preset="thung-lung" />);
    for (const n of [40, 150, 300]) {
      setSlider(/số bước/i, n);
      expect(readout(container)).not.toMatch(/giảm tốc độ học/);
    }
  });

  it('η nhỏ, ít bước: vẫn gợi ý tăng số bước', () => {
    const { container } = render(<HuongGiamGradient preset="bat-det" />);
    setSlider(/tốc độ học/i, Math.log10(0.01));
    expect(readout(container)).toMatch(/tăng số bước/);
  });
});

describe('RangBuocTiepXuc', () => {
  it('f = x + y trên đường tròn: tại t = π/4 hai gradient song song, λ ≈ 0,707; liệt kê max √2', () => {
    const { container } = render(<RangBuocTiepXuc preset="tong-tron" />);
    setSlider(/vị trí t/i, Math.PI / 4);
    expect(readout(container)).toMatch(/∇f ∥ ∇g/);
    expect(readout(container)).toMatch(/λ ≈ 0,707/);
    expect(readout(container)).toMatch(/1,414/);
    setSlider(/vị trí t/i, 0);
    expect(readout(container)).not.toMatch(/∇f ∥ ∇g/);
  });

  it('Cobb–Douglas x^(1/3) y^(2/3) với x + 2y = 6: tiếp xúc tại (2; 2), f = 2', () => {
    const { container } = render(<RangBuocTiepXuc preset="cobb-douglas" />);
    expect(readout(container)).toMatch(/\(2; 2\)/);
    expect(readout(container)).toMatch(/f ≈ 2\b/);
  });
});

describe('GtlnTrenMien', () => {
  it('x² − 2xy + 2y trên [0; 3] × [0; 2]: bước 1 chỉ có điểm dừng (1; 1); bước 3 GTLN 9, GTNN 0 tại hai điểm', () => {
    const { container } = render(<GtlnTrenMien preset="chu-nhat" />);
    fireEvent.change(screen.getByLabelText('Bước'), { target: { value: '1' } });
    expect(readout(container)).toMatch(/\(1; 1\)/);
    expect(readout(container)).not.toMatch(/GTLN/);
    fireEvent.change(screen.getByLabelText('Bước'), { target: { value: '3' } });
    expect(readout(container)).toMatch(/GTLN = 9 tại \(3; 0\)/);
    expect(readout(container)).toMatch(/GTNN = 0 tại \(0; 0\), \(2; 2\)/);
  });
});
