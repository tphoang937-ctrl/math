// @vitest-environment jsdom
/** Thành phần chương Dữ liệu định tính và phi tham số: BangCheo, XepHang, BangSPSS (crosstabs, mann-whitney, wilcoxon, kruskal). */
import { describe, expect, it, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/preact';
import BangCheo from '../../../src/components/tuong-tac/thong-ke/BangCheo';
import XepHang from '../../../src/components/tuong-tac/thong-ke/XepHang';
import BangSPSS from '../../../src/components/tuong-tac/thong-ke/BangSPSS';

afterEach(() => cleanup());
const readout = (c: Element) => c.querySelector('.tt-readout')?.textContent ?? '';

describe('BangCheo', () => {
  const props = { bien_hang: 'Hút thuốc', bien_cot: 'Huyết áp', ten_hang: ['Không hút', 'Hút ít', 'Thường xuyên'], ten_cot: ['Thấp', 'Bình thường', 'Cao'], O: [[15, 80, 20], [8, 20, 16], [4, 8, 29]] };
  it('χ², df, tần số kỳ vọng nhỏ nhất; sửa một ô thì tính lại', () => {
    const { container } = render(<BangCheo {...props} />);
    expect(readout(container)).toContain('χ² = 42,662');
    expect(readout(container)).toContain('df = 4');
    expect(readout(container)).toContain('E nhỏ nhất = 5,54');
    expect(container.querySelectorAll('.tk-cheo-o')).toHaveLength(9);
    fireEvent.input(screen.getByLabelText('Count: Thường xuyên – Cao'), { target: { value: '13' } });
    expect(readout(container)).not.toContain('χ² = 42,662');
  });
  it('bảng 2×2 so sánh hai tỉ lệ: z² = χ²', () => {
    const { container } = render(<BangCheo bien_hang="Ca" bien_cot="Chờ lâu" ten_hang={['Ngày', 'Tối']} ten_cot={['Có', 'Không']} O={[[14, 33], [17, 36]]} />);
    expect(readout(container)).toContain('z = −0,247');
    expect(readout(container)).toContain('z² = 0,061');
  });
});

describe('XepHang', () => {
  it('hạng, U và Z; dịch nhóm 2 lên cao thì U = 0', () => {
    const { container } = render(<XepHang a={[12, 15, 9, 20, 15, 11, 18]} b={[22, 15, 25, 19, 30, 21]} />);
    expect(readout(container)).toContain('R₁ = 32');
    expect(readout(container)).toContain('U = 4');
    expect(readout(container)).toContain('Z = −2,442');
    fireEvent.input(screen.getByRole('slider', { name: /^Dịch nhóm 2/ }), { target: { value: '20' } });
    expect(readout(container)).toContain('U = 0');
  });
});

describe('BangSPSS – mẫu bảng định tính và phi tham số', () => {
  it('crosstabs và mann-whitney', () => {
    render(<BangSPSS mau="crosstabs" so_lieu={{ bien_hang: 'Ca', bien_cot: 'Chờ lâu', ten_hang: ['Ngày', 'Tối'], ten_cot: ['Không', 'Có'], O: [[33, 14], [36, 17]] }} />);
    expect(screen.getByText("Fisher's Exact Test")).toBeTruthy();
    cleanup();
    render(<BangSPSS mau="mann-whitney" so_lieu={{ ten: 'Điểm', nhom1: 'A', nhom2: 'B', a: [12, 15, 9, 20, 15, 11, 18], b: [22, 15, 25, 19, 30, 21] }} />);
    fireEvent.click(screen.getByRole('button', { name: '4.000' }));
    expect(document.querySelector('.tk-giai-thich')!.textContent).toContain('Mann-Whitney U');
    cleanup();
    render(<BangSPSS mau="wilcoxon" so_lieu={{ ten1: 'Trước', ten2: 'Sau', x: [1, 2, 3], y: [2, 4, 5] }} />);
    expect(screen.getAllByText('Sau - Trước').length).toBeGreaterThan(0);
    cleanup();
    render(<BangSPSS mau="kruskal" so_lieu={{ ten: 'Y', nhom: [{ ten: 'A', x: [1, 2] }, { ten: 'B', x: [3, 4] }] }} />);
    expect(screen.getByText('Kruskal-Wallis H')).toBeTruthy();
  });
});
