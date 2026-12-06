// @vitest-environment jsdom
/** Test các minh hoạ chương Biến ngẫu nhiên liên tục (src/components/tuong-tac/xac-suat). */
import { describe, expect, it, afterEach } from 'vitest';
import { render, fireEvent, screen, cleanup } from '@testing-library/preact';
import MatDoDienTich from '../../../src/components/tuong-tac/xac-suat/MatDoDienTich';
import MuPoisson from '../../../src/components/tuong-tac/xac-suat/MuPoisson';
import PhanPhoiChuan from '../../../src/components/tuong-tac/xac-suat/PhanPhoiChuan';
import { poissonProcess } from '../../../src/components/tuong-tac/xac-suat/lib/lien-tuc';

afterEach(() => cleanup());

const readout = (c: Element) => c.querySelector('.tt-readout')!.textContent ?? '';
const sliders = () => screen.getAllByRole('slider') as HTMLInputElement[];

describe('MatDoDienTich', () => {
  it('xác suất là diện tích dưới mật độ = F(b) − F(a)', () => {
    const { container } = render(<MatDoDienTich mau="tam-giac" a={0.5} b={1.5} />);
    expect(readout(container)).toContain('P(0,5 < X < 1,5) = 0,75');
    expect(readout(container)).toContain('0,875 − 0,125');
  });
  it('kéo b thì xác suất đổi; đổi mật độ thì kỳ vọng đổi', () => {
    const { container } = render(<MatDoDienTich mau="tam-giac" a={0.5} b={1.5} />);
    fireEvent.input(sliders()[1], { target: { value: '1' } });
    expect(readout(container)).toContain('P(0,5 < X < 1) = 0,375');
    fireEvent.change(screen.getByLabelText('Mật độ'), { target: { value: 'tuyen-tinh' } });
    expect(readout(container)).toContain('E(X) = 0,6667');
  });
});

describe('MuPoisson', () => {
  it('tính không nhớ của phân phối mũ', () => {
    const { container } = render(<MuPoisson lambda={0.5} s={2} t={1} />);
    expect(readout(container)).toContain('P(X > 3 | X > 2)');
    expect(readout(container)).toContain('0,6065');
  });
  it('dòng Poisson: số biến cố khớp với mô phỏng có hạt giống; đổi lượt thì đổi dãy', () => {
    const { container } = render(<MuPoisson che_do="dong-poisson" lambda={2} hat_giong={7} />);
    const n = poissonProcess(7, 2, 10).length;
    expect(readout(container)).toContain(`${n} biến cố`);
    fireEvent.click(screen.getByText('Lượt mô phỏng khác'));
    const m = poissonProcess(8, 2, 10).length;
    expect(readout(container)).toContain(`${m} biến cố`);
  });
});

describe('PhanPhoiChuan', () => {
  it('chuẩn hoá về z và đọc xác suất', () => {
    const { container } = render(<PhanPhoiChuan mu={100} sigma={15} a={85} b={130} />);
    expect(readout(container)).toContain('z₁ = −1');
    expect(readout(container)).toContain('z₂ = 2');
    expect(readout(container)).toContain('0,8186');
  });
  it('đổi σ thì z đổi', () => {
    const { container } = render(<PhanPhoiChuan mu={100} sigma={15} a={85} b={130} />);
    fireEvent.input(sliders()[1], { target: { value: '30' } });
    expect(readout(container)).toContain('z₁ = −0,5');
  });
});
