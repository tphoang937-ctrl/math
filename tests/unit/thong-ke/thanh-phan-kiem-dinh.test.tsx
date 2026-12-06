// @vitest-environment jsdom
/** Minh hoạ chương 3: BangSPSS, VungBacBo, NhiThucDuoi. */
import { describe, expect, it, afterEach } from 'vitest';
import { render, fireEvent, screen, cleanup } from '@testing-library/preact';
import BangSPSS from '../../../src/components/tuong-tac/thong-ke/BangSPSS';
import VungBacBo from '../../../src/components/tuong-tac/thong-ke/VungBacBo';
import NhiThucDuoi from '../../../src/components/tuong-tac/thong-ke/NhiThucDuoi';

afterEach(() => cleanup());
const readout = (c: Element) => c.querySelector('.tt-readout')!.textContent ?? '';

describe('BangSPSS', () => {
  const so_lieu = { ten: 'Thời gian chờ', n: 100, mean: 44.2, s: 22.749, mu0: 40 };
  it('vẽ hai bảng; bấm một ô thì hiện tên, ý nghĩa và phép thay số', () => {
    const { container } = render(<BangSPSS mau="one-sample-t" so_lieu={so_lieu} />);
    expect(screen.getByText('One-Sample Statistics')).toBeTruthy();
    expect(screen.getByText('Test Value = 40')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: '1.846' }));
    const p = container.querySelector('.tk-giai-thich')!.textContent ?? '';
    expect(p).toContain('t (thống kê kiểm định)');
    expect(p).toContain('Student');
    expect(container.querySelector('.tk-giai-thich .katex')).toBeTruthy();
  });
  it('chế độ che ô: hiện "?" cho tới khi bấm', () => {
    render(<BangSPSS mau="one-sample-t" so_lieu={so_lieu} an={['se', 't']} />);
    expect(screen.queryByRole('button', { name: '2.275' })).toBeNull();
    const che = screen.getAllByRole('button', { name: /^\?/ });
    expect(che).toHaveLength(2);
    fireEvent.click(che[0]!);
    expect(screen.getByRole('button', { name: '2.275' })).toBeTruthy();
  });
  it('Binomial Test có chú thích chiều đối thuyết', () => {
    render(<BangSPSS mau="binomial" so_lieu={{ ten: 'Sinh viên', nhom1: 'Có Laptop', nhom2: 'Chưa có', k: 260, n: 400, p0: 0.7 }} />);
    expect(screen.getByText(/first group < .7/)).toBeTruthy();
  });
});

describe('VungBacBo', () => {
  it('p-value hai phía và quyết định; đổi sang một phía phải thì bác bỏ', () => {
    const { container } = render(<VungBacBo phan_phoi="t" df={99} phia="hai" alpha={0.05} gia_tri={1.846} />);
    expect(readout(container)).toContain('p-value = 0,0679');
    expect(readout(container)).toContain('|t| > 1,984');
    expect(readout(container)).toContain('Chưa đủ cơ sở bác bỏ H₀');
    fireEvent.change(screen.getByLabelText('Đối thuyết H₁'), { target: { value: 'phai' } });
    expect(readout(container)).toContain('p-value = 0,0339');
    expect(readout(container)).toContain('Bác bỏ H₀');
  });
  it('khi H₁ đúng: lực kiểm định và β', () => {
    const { container } = render(<VungBacBo phan_phoi="z" phia="hai" alpha={0.05} gia_tri={1} hien_h1 hieu={2.198} />);
    expect(readout(container)).toContain('lực 1 − β = 0,594');
    expect(readout(container)).toContain('β = 0,406');
  });
});

describe('NhiThucDuoi', () => {
  it('p-value chính xác và xấp xỉ chuẩn', () => {
    const { container } = render(<NhiThucDuoi n={400} p0={0.7} k={260} phia="trai" />);
    expect(readout(container)).toContain('P(X ≤ 260) = 0,0177');
    expect(readout(container)).toContain('z = −2,182');
  });
});
