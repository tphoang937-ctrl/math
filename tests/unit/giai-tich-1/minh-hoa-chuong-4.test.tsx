// @vitest-environment jsdom
/** Test cho minh hoạ chương 4 của Giải tích 1 (viết trước mã). */
import { describe, expect, it, afterEach } from 'vitest';
import { render, fireEvent, screen, cleanup } from '@testing-library/preact';
import ViPhan from '../../../src/components/tuong-tac/giai-tich-1/ViPhan';
import GiaTriTrungBinh from '../../../src/components/tuong-tac/giai-tich-1/GiaTriTrungBinh';
import LopitalTiSo from '../../../src/components/tuong-tac/giai-tich-1/LopitalTiSo';
import BangBienThien from '../../../src/components/tuong-tac/giai-tich-1/BangBienThien';
import DaThucTaylor from '../../../src/components/tuong-tac/giai-tich-1/DaThucTaylor';

afterEach(() => cleanup());

const setSlider = (name: RegExp, v: number) =>
  fireEvent.input(screen.getByRole('slider', { name }), { target: { value: String(v) } });

describe('ViPhan', () => {
  it('y = x² tại x₀ = 1, Δx = 0,1: Δy = 0,21, dy = 0,2, sai số 0,01', () => {
    render(<ViPhan f="x^2" x0={1} />);
    setSlider(/^Δx/, 0.1);
    expect(screen.getByText(/Δy = 0,21(?!\d)/)).toBeTruthy();
    expect(screen.getByText(/dy = 0,2(?!\d)/)).toBeTruthy();
    expect(screen.getByText(/Δy − dy = 0,01(?!\d)/)).toBeTruthy();
  });
});

describe('GiaTriTrungBinh', () => {
  it('x³ trên [0; 3]: cát tuyến hệ số góc 9, c ≈ 1,7321; đổi b = 2 thì c ≈ 1,1547', () => {
    render(<GiaTriTrungBinh f="x^3" a={0} b={3} />);
    expect(screen.getByText(/Hệ số góc cát tuyến = 9(?!\d)/)).toBeTruthy();
    expect(screen.getByText(/c ≈ 1,7321/)).toBeTruthy();
    setSlider(/^b/, 2);
    expect(screen.getByText(/c ≈ 1,1547/)).toBeTruthy();
  });
});

describe('LopitalTiSo', () => {
  it('đề cuối kỳ 2024–2025: giới hạn −1/3', () => {
    render(<LopitalTiSo preset="ck24" />);
    expect(screen.getByText(/lim f\/g = −0,3333/)).toBeTruthy();
  });
  it('phản ví dụ: f′/g′ không có giới hạn', () => {
    render(<LopitalTiSo preset="phan-vi-du" />);
    expect(screen.getByText(/f′\/g′ không có giới hạn/)).toBeTruthy();
  });
});

describe('BangBienThien', () => {
  it('x³ − 3x trên [−3; 3]: cực đại tại −1, cực tiểu tại 1, điểm uốn tại 0', () => {
    render(<BangBienThien f="x^3 - 3*x" a={-3} b={3} />);
    expect(screen.getByText(/Cực đại tại x ≈ −1(?!\d|,\d)/)).toBeTruthy();
    expect(screen.getByText(/Cực tiểu tại x ≈ 1(?!\d|,\d)/)).toBeTruthy();
    expect(screen.getByText(/Điểm uốn tại x ≈ 0(?!\d|,\d)/)).toBeTruthy();
  });
  it('dùng quy ước lồi/lõm của giáo trình: f″ > 0 thì lõm, f″ < 0 thì lồi', () => {
    render(<BangBienThien f="x^3 - 3*x" a={-3} b={3} />);
    expect(screen.getByText(/f″ dương thì đồ thị lõm/)).toBeTruthy();
    expect(screen.getByText(/âm thì lồi/)).toBeTruthy();
  });
});

describe('DaThucTaylor', () => {
  it('đề giữa kỳ 2026–2027: P₂(x) = 1 − 0,5x − 0,125x²', () => {
    render(<DaThucTaylor preset="gk26" />);
    setSlider(/^Bậc n/, 2);
    expect(screen.getByText('P₂(x) = 1 − 0,5x − 0,125x²')).toBeTruthy();
  });
  it('đề giữa kỳ 2023–2024: P₃(x) = x + 2x² + 2x³', () => {
    render(<DaThucTaylor preset="gk23" />);
    setSlider(/^Bậc n/, 3);
    expect(screen.getByText('P₃(x) = x + 2x² + 2x³')).toBeTruthy();
  });
  it('khai triển tại x₀ = 1 viết theo (x − 1)', () => {
    render(<DaThucTaylor preset="gk24" />);
    setSlider(/^Bậc n/, 1);
    expect(screen.getByText(/P₁\(x\) = 7,389 \+ 14,778\(x − 1\)/)).toBeTruthy();
  });
});
