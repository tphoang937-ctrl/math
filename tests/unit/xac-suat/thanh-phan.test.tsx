// @vitest-environment jsdom
/** Test các minh hoạ tương tác của môn Xác suất thống kê (src/components/tuong-tac/xac-suat). */
import { describe, expect, it, afterEach } from 'vitest';
import { render, fireEvent, screen, cleanup } from '@testing-library/preact';
import BonCachLayMau from '../../../src/components/tuong-tac/xac-suat/BonCachLayMau';
import TanSuatHoiTu from '../../../src/components/tuong-tac/xac-suat/TanSuatHoiTu';
import CayBayes from '../../../src/components/tuong-tac/xac-suat/CayBayes';
import LuoiXucXac from '../../../src/components/tuong-tac/xac-suat/LuoiXucXac';

afterEach(() => cleanup());

const readout = (c: Element) => c.querySelector('.tt-readout')!.textContent ?? '';

describe('BonCachLayMau', () => {
  it('đếm và liệt kê theo lựa chọn có thứ tự / có hoàn lại', () => {
    const { container } = render(<BonCachLayMau n={4} k={2} />);
    expect(readout(container)).toContain('6 cách');
    expect(container.querySelectorAll('.xs-bo').length).toBe(6);
    fireEvent.click(screen.getByLabelText('Có phân biệt thứ tự'));
    expect(readout(container)).toContain('12 cách');
    fireEvent.click(screen.getByLabelText('Có hoàn lại (được lặp)'));
    expect(readout(container)).toContain('16 cách');
    expect(container.querySelectorAll('.xs-bo').length).toBe(16);
  });
  it('k > n khi không hoàn lại thì không có cách nào', () => {
    const { container } = render(<BonCachLayMau n={2} k={3} />);
    expect(readout(container)).toContain('0 cách');
  });
});

describe('LuoiXucXac', () => {
  it('chế độ phép toán: tô đúng số ô của biến cố kết quả', () => {
    const { container } = render(<LuoiXucXac a="dau-chan" b="tong-8" phep="giao" />);
    expect(container.querySelectorAll('.xs-o').length).toBe(36);
    expect(container.querySelectorAll('.xs-o.xs-chon').length).toBe(3);
    expect(readout(container)).toContain('3/36');
    fireEvent.change(screen.getByLabelText('Phép toán'), { target: { value: 'hop' } });
    expect(container.querySelectorAll('.xs-o.xs-chon').length).toBe(20);
  });
  it('chế độ điều kiện: làm mờ ngoài B và đọc P(A | B)', () => {
    const { container } = render(<LuoiXucXac che_do="dieu-kien" a="tong-8" b="dau-chan" />);
    expect(container.querySelectorAll('.xs-o.xs-mo').length).toBe(18);
    expect(readout(container)).toContain('P(A | B) = 3/18');
    expect(readout(container)).toContain('không độc lập');
    fireEvent.change(screen.getByLabelText('Biến cố A'), { target: { value: 'tong-7' } });
    expect(readout(container)).toContain('độc lập');
    expect(readout(container)).not.toContain('không độc lập');
  });
});

describe('TanSuatHoiTu', () => {
  it('tung thêm làm tăng n, cùng hạt giống cho cùng kết quả', () => {
    const r1 = render(<TanSuatHoiTu hat_giong={5} />);
    expect(readout(r1.container)).toContain('n = 0');
    fireEvent.click(screen.getByText('Tung thêm 100'));
    const t1 = readout(r1.container);
    expect(t1).toContain('n = 100');
    cleanup();
    const r2 = render(<TanSuatHoiTu hat_giong={5} />);
    fireEvent.click(screen.getByText('Tung thêm 100'));
    expect(readout(r2.container)).toBe(t1);
    fireEvent.click(screen.getByText('Đặt lại'));
    expect(readout(r2.container)).toContain('n = 0');
  });
  it('đổi phép thử sang xúc xắc thì xác suất lý thuyết là 1/6', () => {
    const { container } = render(<TanSuatHoiTu hat_giong={1} />);
    fireEvent.change(screen.getByLabelText('Phép thử'), { target: { value: 'xuc-xac' } });
    expect(readout(container)).toContain('1/6');
  });
});

describe('CayBayes', () => {
  it('đọc giá trị tiên đoán dương và cập nhật khi đổi tỉ lệ bệnh', () => {
    const { container } = render(<CayBayes ti_le={0.01} do_nhay={0.99} dac_hieu={0.95} />);
    expect(readout(container)).toContain('P(bệnh | dương tính) ≈ 0,1667');
    const s = screen.getAllByRole('slider')[0]!;
    fireEvent.input(s, { target: { value: '0.1' } });
    expect(readout(container)).toContain('P(bệnh | dương tính) ≈ 0,6875');
    expect(container.querySelectorAll('svg.tt-plot').length).toBeGreaterThan(0);
  });
  it('nhãn của lưới diện tích nằm trong khung vẽ (không bị cắt mất)', () => {
    const { container } = render(<CayBayes ti_le={0.01} do_nhay={0.99} dac_hieu={0.95} />);
    const luoi = container.querySelectorAll('svg.tt-plot')[1]!;
    const cao = Number(luoi.getAttribute('viewBox')!.split(' ')[3]);
    const nhan = [...luoi.querySelectorAll('text.tt-label')];
    expect(nhan.map((t) => t.textContent)).toEqual(expect.arrayContaining(['bệnh', 'không bệnh']));
    for (const t of nhan) {
      const y = Number(t.getAttribute('y'));
      // y là đường chân chữ: chữ cao khoảng 12 đơn vị phía trên
      expect(y, t.textContent ?? '').toBeGreaterThanOrEqual(12);
      expect(y, t.textContent ?? '').toBeLessThanOrEqual(cao);
    }
  });
});
