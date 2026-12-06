// @vitest-environment jsdom
/** Test minh hoạ mật độ đồng thời liên tục (MatDoDongThoi). */
import { describe, expect, it, afterEach } from 'vitest';
import { render, fireEvent, cleanup, screen } from '@testing-library/preact';
import MatDoDongThoi from '../../../src/components/tuong-tac/xac-suat/MatDoDongThoi';

afterEach(() => cleanup());

const readout = (c: Element) => c.querySelector('.tt-readout')!.textContent ?? '';
const chon = (nhan: string, gt: string) => fireEvent.change(screen.getByLabelText(nhan), { target: { value: gt } });

describe('MatDoDongThoi', () => {
  it('mặc định f = x + y, P(X ≤ 0,5; Y ≤ 0,5) = 0,125, không độc lập', () => {
    const { container } = render(<MatDoDongThoi />);
    expect(readout(container)).toContain('0,125');
    expect(readout(container)).toContain('không độc lập');
  });
  it('đổi sang biến cố X + Y ≤ t (t = 1): xác suất 1/3', () => {
    const { container } = render(<MatDoDongThoi su_kien="tong" t={1} />);
    expect(readout(container)).toContain('0,3333');
  });
  it('chọn mật độ 4xy thì báo độc lập và hiệp phương sai 0', () => {
    const { container } = render(<MatDoDongThoi />);
    chon('Mật độ đồng thời', 'tich');
    expect(readout(container)).toContain('X và Y độc lập');
    expect(readout(container)).toContain('cov(X, Y) = 0');
    expect(readout(container)).toContain('0,0625'); // a²b² = 1/16
  });
});
