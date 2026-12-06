// @vitest-environment jsdom
/** Minh hoạ chương 1 môn Toán thống kê (src/components/tuong-tac/thong-ke). */
import { describe, expect, it, afterEach } from 'vitest';
import { render, fireEvent, screen, cleanup } from '@testing-library/preact';
import DuLieuMau from '../../../src/components/tuong-tac/thong-ke/DuLieuMau';
import LayMauLap from '../../../src/components/tuong-tac/thong-ke/LayMauLap';
import BangTra from '../../../src/components/tuong-tac/thong-ke/BangTra';
import { TONG_THE, layMauTrungBinh } from '../../../src/components/tuong-tac/thong-ke/lib/lay-mau';
import { doLechChuan } from '../../../src/components/tuong-tac/thong-ke/lib/mo-ta';
import { fmt } from '../../../src/lib/math/format';

afterEach(() => cleanup());
const readout = (c: Element) => c.querySelector('.tt-readout')!.textContent ?? '';

describe('DuLieuMau', () => {
  const A = [2, 4, 4, 5, 7, 8, 9, 10, 12, 30];
  it('in các đặc trưng mẫu và giá trị ngoại lai', () => {
    const { container } = render(<DuLieuMau du_lieu={A} mien={[0, 40]} />);
    const r = readout(container);
    expect(r).toContain('x̄ = 9,1');
    expect(r).toContain('Me = 7,5');
    expect(r).toContain('S = 7,965');
    expect(r).toContain('IQR = 6,5');
    expect(r).toContain('Ngoại lai: 30');
  });
  it('kéo (phím mũi tên) điểm lớn nhất về gần: trung bình đổi, trung vị giữ nguyên, hết ngoại lai', () => {
    const { container } = render(<DuLieuMau du_lieu={A} mien={[0, 40]} />);
    const p = screen.getByLabelText('Giá trị thứ 10');
    for (let i = 0; i < 2; i++) fireEvent.keyDown(p, { key: 'ArrowLeft', shiftKey: true });
    const r = readout(container);
    expect(r).toContain('x̄ = 7,1');
    expect(r).toContain('Me = 7,5');
    expect(r).toContain('Ngoại lai: không có');
    fireEvent.click(screen.getByText('Khôi phục dữ liệu ban đầu'));
    expect(readout(container)).toContain('x̄ = 9,1');
  });
});

describe('LayMauLap', () => {
  it('lấy 100 mẫu: độ lệch chuẩn của các x̄ so với σ/√n', () => {
    const { container } = render(<LayMauLap tong_the="lech-phai" n={25} hat_giong={11} />);
    expect(readout(container)).toContain('Chưa lấy mẫu nào');
    fireEvent.click(screen.getByText('Lấy 100 mẫu'));
    const xb = layMauTrungBinh(TONG_THE['lech-phai'], 25, 100, 11);
    const r = readout(container);
    expect(r).toContain('100 mẫu');
    expect(r).toContain(`độ lệch chuẩn của các x̄ = ${fmt(doLechChuan(xb), 3)}`);
    expect(r).toContain('σ/√n = 30/√25 = 6');
  });
  it('đổi cỡ mẫu thì xoá các mẫu cũ', () => {
    const { container } = render(<LayMauLap tong_the="chuan" n={4} hat_giong={1} />);
    fireEvent.click(screen.getByText('Lấy 1 mẫu'));
    expect(readout(container)).toContain('1 mẫu');
    fireEvent.input(screen.getAllByRole('slider')[0]!, { target: { value: '16' } });
    expect(readout(container)).toContain('Chưa lấy mẫu nào');
  });
});

describe('BangTra', () => {
  it('tra phân vị Student và khi bình phương', () => {
    const { container } = render(<BangTra phan_phoi="t" df={99} alpha={0.025} />);
    expect(readout(container)).toContain('1,984');
    fireEvent.change(screen.getByLabelText('Phân phối'), { target: { value: 'chi2' } });
    fireEvent.input(screen.getByRole('slider', { name: /^Bậc tự do/ }), { target: { value: '4' } });
    fireEvent.input(screen.getByRole('slider', { name: /^α/ }), { target: { value: '0.05' } });
    expect(readout(container)).toContain('9,488');
  });
  it('xác suất đuôi của một giá trị nhập vào', () => {
    const { container } = render(<BangTra phan_phoi="t" df={99} alpha={0.025} x={2.001} />);
    expect(readout(container)).toContain('P(T > 2,001) = 0,0241');
  });
});
