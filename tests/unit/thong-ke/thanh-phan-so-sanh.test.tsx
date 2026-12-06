// @vitest-environment jsdom
/** Thành phần chương So sánh trung bình: BangSPSS (paired, independent, anova), CapTruocSau, HaiNhom, PhanTachPhuongSai. */
import { describe, expect, it, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/preact';

afterEach(() => cleanup());
import BangSPSS from '../../../src/components/tuong-tac/thong-ke/BangSPSS';
import CapTruocSau from '../../../src/components/tuong-tac/thong-ke/CapTruocSau';
import HaiNhom from '../../../src/components/tuong-tac/thong-ke/HaiNhom';
import PhanTachPhuongSai from '../../../src/components/tuong-tac/thong-ke/PhanTachPhuongSai';

const readout = (c: HTMLElement) => c.querySelector('.tt-readout')?.textContent ?? '';

describe('BangSPSS – các mẫu bảng so sánh trung bình', () => {
  it('paired-t, independent-t, anova', () => {
    const { unmount } = render(<BangSPSS mau="paired-t" so_lieu={{ ten1: 'Trước', ten2: 'Sau', n: 36, m1: 7.25, s1: 0.996, m2: 8.25, s2: 1.317, sd: 1.242 }} />);
    expect(screen.getByText('Paired Samples Test')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: '-4.831' }));
    expect(document.querySelector('.tk-giai-thich')!.textContent).toContain('số cặp');
    unmount();
    const r2 = render(<BangSPSS mau="independent-t" so_lieu={{ ten: 'Năng suất', nhom1: 'A', nhom2: 'B', n1: 18, m1: 57.1111, s1: 4.84936, n2: 20, m2: 62.1, s2: 3.53777, levene: { F: 1.667, sig: 0.205 } }} />);
    expect(screen.getByText('Equal variances not assumed')).toBeTruthy();
    r2.unmount();
    render(<BangSPSS mau="anova" so_lieu={{ ten: 'Y', nhom: [{ ten: 'A', n: 5, mean: 4, s: 3.536 }, { ten: 'B', n: 5, mean: 3.4, s: 1.140 }, { ten: 'C', n: 5, mean: 8, s: 2.739 }], tukey: true }} />);
    expect(screen.getByText('Multiple Comparisons')).toBeTruthy();
  });
});

describe('CapTruocSau', () => {
  it('so sánh kiểm định cặp với coi như hai mẫu độc lập', () => {
    const { container } = render(<CapTruocSau n={36} m1={7.25} s1={0.996} m2={8.25} s2={1.317} r={0.45} />);
    const t = readout(container);
    expect(t).toContain('S_d = 1,243');
    expect(t).toContain('t = −4,826');
    expect(t).toContain('t = −3,634');
    fireEvent.input(screen.getByRole('slider', { name: /^Hệ số tương quan/ }), { target: { value: '0' } });
    expect(readout(container)).toContain('S_d = 1,651');
  });
});

describe('HaiNhom', () => {
  it('t gộp và Welch', () => {
    const { container } = render(<HaiNhom n1={18} m1={57.1111} s1={4.84936} n2={20} m2={62.1} s2={3.53777} />);
    const t = readout(container);
    expect(t).toContain('t = −3,649');
    expect(t).toContain('df = 36');
    expect(t).toContain('t = −3,589');
    expect(t).toContain('df = 30,85');
  });
});

describe('PhanTachPhuongSai', () => {
  it('F từ dữ liệu và khi tăng độ phân tán trong nhóm', () => {
    const { container } = render(<PhanTachPhuongSai du_lieu={[[1, 2, 3, 4, 10], [2, 3, 3, 4, 5], [5, 6, 8, 9, 12]]} />);
    expect(readout(container)).toContain('F = 4,404');
    expect(readout(container)).toContain('p-value = 0,0368');
    fireEvent.input(screen.getByRole('slider', { name: /^Độ phân tán trong nhóm/ }), { target: { value: '2' } });
    expect(readout(container)).toContain('F = 1,101');
  });
});
