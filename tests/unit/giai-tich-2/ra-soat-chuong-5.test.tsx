// @vitest-environment jsdom
/** Rà soát chương Tích phân đường và mặt: các trường hợp biên của minh hoạ (viết trước khi sửa mã). */
import { describe, expect, it, afterEach } from 'vitest';
import { render, fireEvent, screen, cleanup } from '@testing-library/preact';
import TruongVecto from '../../../src/components/tuong-tac/giai-tich-2/TruongVecto';
import GreenLuuSo from '../../../src/components/tuong-tac/giai-tich-2/GreenLuuSo';
import ThongLuongMat from '../../../src/components/tuong-tac/giai-tich-2/ThongLuongMat';

afterEach(() => cleanup());

const readout = (c: Element) => c.querySelector('.tt-readout')?.textContent ?? '';
const setSlider = (name: RegExp, v: number) =>
  fireEvent.input(screen.getByRole('slider', { name }), { target: { value: String(v) } });
const chon = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });

describe('GreenLuuSo: xoáy điểm, miền chứa gốc', () => {
  it('dạng lưu số: hai vế lệch (2π so với 0)', () => {
    const { container } = render(<GreenLuuSo truong="xoay-diem" mien="tron" />);
    expect(readout(container)).toMatch(/≈ 6,28/);
    expect(readout(container)).toMatch(/không khớp/);
  });
  it('dạng thông lượng: hai vế đều ≈ 0 nên không được báo "không khớp", nhưng vẫn cảnh báo giả thiết bị vi phạm', () => {
    const { container } = render(<GreenLuuSo truong="xoay-diem" mien="tron" />);
    chon('Dạng', 'thong-luong');
    const t = readout(container);
    expect(t).not.toMatch(/không khớp/);
    expect(t).toMatch(/giả thiết/);
  });
  it('miền không chứa gốc: hai vế khớp ở cả hai dạng, không cảnh báo', () => {
    const { container } = render(<GreenLuuSo truong="xoay-diem" mien="tron" tam={[2, 0]} co={0.5} />);
    expect(readout(container)).toMatch(/Hai vế khớp/);
    chon('Dạng', 'thong-luong');
    expect(readout(container)).toMatch(/Hai vế khớp/);
    expect(readout(container)).not.toMatch(/giả thiết/);
  });
});

describe('ThongLuongMat: đĩa tại gốc, thông lượng bằng 0', () => {
  it('trường quay, đĩa nghiêng: dòng chảy qua theo hai chiều bù trừ, không phải "lướt dọc mặt đĩa"', () => {
    const { container } = render(<ThongLuongMat che_do="dia" truong="quay" />);
    setSlider(/góc θ/i, 60);
    const t = readout(container);
    expect(t).not.toMatch(/lướt dọc/);
    expect(t).toMatch(/bù trừ/);
  });
  it('trường nguồn: trường nằm trong mặt đĩa, đúng là lướt dọc', () => {
    const { container } = render(<ThongLuongMat che_do="dia" truong="nguon" />);
    setSlider(/góc θ/i, 60);
    expect(readout(container)).toMatch(/lướt dọc/);
  });
});

describe('TruongVecto: nhãn tô màu', () => {
  it('gọi tên màu (xanh dương, cam), không dùng tên token "chính", "phụ"', () => {
    render(<TruongVecto preset="cat" />);
    const nhan = Array.from((screen.getByLabelText('Tô màu') as HTMLSelectElement).options).map((o) => o.textContent ?? '');
    expect(nhan.join(' ')).not.toMatch(/chính|phụ/);
    expect(nhan.join(' ')).toMatch(/xanh dương/);
    expect(nhan.join(' ')).toMatch(/cam/);
  });
});
