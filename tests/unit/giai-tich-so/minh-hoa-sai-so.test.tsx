// @vitest-environment jsdom
import { describe, expect, it, afterEach } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/preact';
import ChuSoChac from '../../../src/components/tuong-tac/giai-tich-so/ChuSoChac';
import LanTruyenSaiSo from '../../../src/components/tuong-tac/giai-tich-so/LanTruyenSaiSo';
import MatChuSo from '../../../src/components/tuong-tac/giai-tich-so/MatChuSo';

afterEach(() => cleanup());
const q = (c: Element, k: string) => c.querySelector(`[data-ket-qua="${k}"]`)!.textContent!;

describe('ChuSoChac', () => {
  it('tô chữ số chắc theo Δa và cập nhật khi đổi số', () => {
    const { container } = render(<ChuSoChac a="3.1416" delta={0.0005} />);
    const digits = () => [...container.querySelectorAll('[data-chu-so]')].map((e) => e.getAttribute('data-chac'));
    expect(digits()).toEqual(['1', '1', '1', '1', '0']);
    expect(q(container, 'so-chu-so-chac')).toBe('4');
    fireEvent.input(container.querySelector('input[type="text"]')!, { target: { value: '2,71' } });
    expect(digits()).toEqual(['1', '1', '1']);
  });
  it('báo lỗi khi nhập không phải số', () => {
    const { container } = render(<ChuSoChac a="3.1416" delta={0.0005} />);
    fireEvent.input(container.querySelector('input[type="text"]')!, { target: { value: 'abc' } });
    expect(container.textContent).toMatch(/Nhập một số thập phân/);
  });
  it('có hình vẽ khoảng chứa số đúng', () => {
    const { container } = render(<ChuSoChac a="3.1416" delta={0.0005} />);
    expect(container.querySelector('svg[role="img"]')).toBeTruthy();
  });
});

describe('LanTruyenSaiSo', () => {
  it('phép trừ hai số gần nhau khuếch đại sai số tương đối', () => {
    const { container } = render(<LanTruyenSaiSo phep="tru" x={10.01} y={10} dx={0.005} dy={0.005} />);
    expect(q(container, 'delta-uoc-luong')).toBe('0,01');
    expect(q(container, 'delta-tuong-doi-ra')).toBe('100%');
  });
  it('phép nhân: sai số tương đối xấp xỉ tổng sai số tương đối', () => {
    const { container } = render(<LanTruyenSaiSo phep="nhan" x={2} y={4} dx={0.02} dy={0.04} />);
    expect(q(container, 'delta-tuong-doi-ra')).toBe('2%');
  });
});

describe('MatChuSo', () => {
  it('(1 − cos x)/x² với 4 chữ số tại x = 0,01: công thức trực tiếp cho 0, công thức biến đổi cho 0,5', () => {
    const { container } = render(<MatChuSo vi_du="1-cos" t={4} x={0.01} />);
    expect(q(container, 'truc-tiep')).toBe('0');
    expect(q(container, 'bien-doi')).toBe('0,5');
  });
  it('tăng số chữ số t thì công thức trực tiếp tốt lên', () => {
    const { container } = render(<MatChuSo vi_du="1-cos" t={10} x={0.01} />);
    expect(Number(q(container, 'truc-tiep').replace(',', '.'))).toBeCloseTo(0.5, 2);
  });
});

describe('sửa lỗi hiển thị minh hoạ chương 1', () => {
  it('ChuSoChac: nhãn trên hình ghi đủ chữ số của a − Δa và a + Δa (không dùng vạch trục làm tròn 3 chữ số)', () => {
    const { container } = render(<ChuSoChac a="3.1416" delta={0.0005} />);
    const svgText = container.querySelector('svg[role="img"]')!.textContent!;
    expect(svgText).toContain('3,1411');
    expect(svgText).toContain('3,1421');
    expect(svgText).not.toMatch(/3,14\s*3,14/);
  });
  it('MatChuSo: sai số vẽ thành các điểm mẫu rời (không nối thành đường đứt đoạn)', () => {
    const { container } = render(<MatChuSo vi_du="1-cos" t={4} x={0.01} />);
    expect(container.querySelectorAll('[data-mau="truc-tiep"]').length).toBeGreaterThanOrEqual(100);
    expect(container.querySelectorAll('[data-mau="bien-doi"]').length).toBeGreaterThanOrEqual(100);
  });
});
