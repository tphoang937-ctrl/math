// @vitest-environment jsdom
/** Test các minh hoạ hàm đặc trưng và định lý giới hạn trung tâm. */
import { describe, expect, it, afterEach } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/preact';
import HamDacTrung from '../../../src/components/tuong-tac/xac-suat/HamDacTrung';
import DacTrungTong from '../../../src/components/tuong-tac/xac-suat/DacTrungTong';
import TongChuanHoa from '../../../src/components/tuong-tac/xac-suat/TongChuanHoa';
import { saiLechDacTrung, khoangCachKolmogorov, canBerryEsseen, PHAN_PHOI_TONG } from '../../../src/components/tuong-tac/xac-suat/lib/dac-trung';
import { fmt } from '../../../src/lib/math/format';

afterEach(() => cleanup());
const readout = (c: Element) => c.querySelector('.tt-readout')!.textContent ?? '';
const chonTrong = (c: Element, i: number, gt: string) => fireEvent.change(c.querySelectorAll('select')[i], { target: { value: gt } });

describe('HamDacTrung', () => {
  it('Bernoulli 0,3 tại t₀ = 1: đọc φ(t₀) và moment lấy từ đạo hàm tại 0', () => {
    const { container } = render(<HamDacTrung phan_phoi="bernoulli" t0={1} />);
    const r = readout(container);
    expect(r).toContain(fmt(0.7 + 0.3 * Math.cos(1), 4));
    expect(r).toContain(fmt(0.3 * Math.sin(1), 4));
    expect(r).toContain('E(Y) ≈ 0,3');
    expect(container.querySelectorAll('polyline').length).toBeGreaterThanOrEqual(2);
  });
  it('dịch X thành Y = X + b: môđun |φ(t₀)| không đổi, E(Y) = E(X) + b', () => {
    const { container } = render(<HamDacTrung phan_phoi="mu" t0={1} b={2} />);
    const r = readout(container);
    expect(r).toContain(`|φ(t₀)| = ${fmt(1 / Math.sqrt(2), 4)}`);
    expect(r).toContain('E(Y) ≈ 3');
  });
  it('Cauchy: φ không khả vi tại 0, không có kỳ vọng', () => {
    const { container } = render(<HamDacTrung phan_phoi="mu" />);
    chonTrong(container, 0, 'cauchy');
    expect(readout(container)).toContain('không khả vi tại 0');
  });
});

describe('DacTrungTong', () => {
  it('mũ, n = 16: sai lệch sup so với e^{−t²/2}', () => {
    const { container } = render(<DacTrungTong phan_phoi="mu" n={16} />);
    expect(readout(container)).toContain(fmt(saiLechDacTrung('mu', 1, 16), 4));
  });
  it('Cauchy: chia cho n, hàm đặc trưng không đổi, không tiến về e^{−t²/2}', () => {
    const { container } = render(<DacTrungTong phan_phoi="cauchy" n={16} />);
    expect(readout(container)).toContain('không phụ thuộc n');
  });
});

describe('TongChuanHoa', () => {
  it('mũ, n = 10: khoảng cách Kolmogorov và cận Berry–Esseen', () => {
    const { container } = render(<TongChuanHoa phan_phoi="mu" n={10} />);
    const d = PHAN_PHOI_TONG.mu;
    expect(readout(container)).toContain(fmt(khoangCachKolmogorov('mu', 1, 10), 4));
    expect(readout(container)).toContain(fmt(canBerryEsseen(d.rho(1), d.sigma(1), 10), 4));
  });
  it('Bernoulli: vẽ cột (rời rạc); bật hàm phân phối thì vẽ đường bậc thang', () => {
    const { container } = render(<TongChuanHoa phan_phoi="bernoulli" n={5} />);
    expect(container.querySelectorAll('polygon').length).toBeGreaterThanOrEqual(6);
    fireEvent.click(container.querySelector('input[type="checkbox"]')!);
    expect(container.querySelectorAll('polyline').length).toBeGreaterThanOrEqual(2);
  });
});
