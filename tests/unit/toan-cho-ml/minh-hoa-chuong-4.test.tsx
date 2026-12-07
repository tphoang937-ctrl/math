// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/preact';
import HopLyTheoThamSo from '../../../src/components/tuong-tac/toan-cho-ml/HopLyTheoThamSo';
import HoiQuyBaGocNhin from '../../../src/components/tuong-tac/toan-cho-ml/HoiQuyBaGocNhin';

afterEach(() => cleanup());
const so = (c: Element, ten: string) => Number(c.querySelector(`[${ten}]`)!.getAttribute(ten));

describe('HopLyTheoThamSo', () => {
  it('nút đặt theo MLE cho NLL nhỏ nhất (Gauss: trung bình)', () => {
    const { container } = render(<HopLyTheoThamSo du_lieu={[1, 2, 3, 4, 10]} mu={0} />);
    const truoc = so(container, 'data-nll');
    fireEvent.click(screen.getByRole('button', { name: /Đặt tham số theo MLE/ }));
    expect(so(container, 'data-nll')).toBeLessThan(truoc);
    expect(so(container, 'data-mu')).toBeCloseTo(4);
  });
  it('Laplace: MLE vị trí là trung vị', () => {
    const { container } = render(<HopLyTheoThamSo du_lieu={[1, 2, 3, 4, 10]} />);
    fireEvent.change(screen.getByLabelText(/Mô hình/), { target: { value: 'laplace' } });
    fireEvent.click(screen.getByRole('button', { name: /Đặt tham số theo MLE/ }));
    expect(so(container, 'data-mu')).toBeCloseTo(3);
  });
  it('dữ liệu dồn sát, thang đo nhỏ: NLL âm vẫn nằm trong khung đồ thị (trục không cắt ở 0)', () => {
    const { container } = render(<HopLyTheoThamSo du_lieu={[3, 3, 3.25, 3, 3]} mu={3} />);
    fireEvent.input(screen.getByRole('slider', { name: /Thang đo σ/ }), { target: { value: '0.2' } });
    const nll = so(container, 'data-nll-min');
    expect(nll).toBeLessThan(0);
    const [lo, hi] = JSON.parse(container.querySelector('[data-truc-nll]')!.getAttribute('data-truc-nll')!);
    expect(lo).toBeLessThan(nll);
    expect(hi).toBeGreaterThan(nll);
  });
  it('mọi điểm trùng nhau: báo σ̂ = 0 (hợp lý không bị chặn) thay vì lặng lẽ đặt σ = 0,2', () => {
    const { container } = render(<HopLyTheoThamSo du_lieu={[4, 4, 4, 4, 4]} />);
    fireEvent.click(screen.getByRole('button', { name: /Đặt tham số theo MLE/ }));
    expect(container.textContent).toMatch(/không bị chặn/);
  });
  it('kéo một điểm ra xa: MLE Gauss dịch, MLE Laplace đứng yên', () => {
    const { container } = render(<HopLyTheoThamSo du_lieu={[1, 2, 3, 4, 5]} />);
    const g0 = so(container, 'data-mle-gauss');
    const l0 = so(container, 'data-mle-laplace');
    const d = screen.getByRole('slider', { name: /Điểm dữ liệu 5/ });
    for (let i = 0; i < 5; i++) fireEvent.keyDown(d, { key: 'ArrowRight', shiftKey: true });
    expect(so(container, 'data-mle-gauss')).toBeGreaterThan(g0);
    expect(so(container, 'data-mle-laplace')).toBeCloseTo(l0);
  });
});

describe('HoiQuyBaGocNhin', () => {
  it('ba góc nhìn cùng một nghiệm (b; a) và RSS', () => {
    const { container } = render(<HoiQuyBaGocNhin y={[1, 2, 4]} />);
    expect(so(container, 'data-b')).toBeCloseTo(5 / 6);
    expect(so(container, 'data-a')).toBeCloseTo(1.5);
    for (const g of ['toi-uu', 'xac-suat', 'hinh-chieu']) {
      fireEvent.change(screen.getByLabelText(/Góc nhìn/), { target: { value: g } });
      expect(so(container, 'data-rss')).toBeCloseTo(1 / 6);
      expect(container.querySelector(`[data-goc-nhin="${g}"]`)).not.toBeNull();
    }
  });
  it('góc nhìn hình chiếu: phần dư vuông góc với mặt phẳng cột', () => {
    const { container } = render(<HoiQuyBaGocNhin y={[1, 2, 4]} goc_nhin="hinh-chieu" />);
    expect(Math.abs(so(container, 'data-e-cham-1'))).toBeLessThan(1e-9);
    expect(Math.abs(so(container, 'data-e-cham-x'))).toBeLessThan(1e-9);
  });
  it('góc nhìn tối ưu: η vượt ngưỡng thì phân kỳ', () => {
    const { container } = render(<HoiQuyBaGocNhin y={[1, 2, 4]} goc_nhin="toi-uu" />);
    expect(container.querySelector('[data-trang-thai]')!.getAttribute('data-trang-thai')).toBe('hoi-tu');
    fireEvent.input(screen.getByRole('slider', { name: /Tốc độ học/ }), { target: { value: '0.5' } });
    expect(container.querySelector('[data-trang-thai]')!.getAttribute('data-trang-thai')).toBe('phan-ky');
  });
  it('góc nhìn xác suất: σ̂² = RSS/n cho log-hợp lý lớn nhất', () => {
    const { container } = render(<HoiQuyBaGocNhin y={[1, 2, 4]} goc_nhin="xac-suat" />);
    fireEvent.click(screen.getByRole('button', { name: /Đặt σ theo MLE/ }));
    const l = so(container, 'data-log-hop-ly');
    expect(so(container, 'data-sigma') ** 2).toBeCloseTo(1 / 18);
    fireEvent.input(screen.getByRole('slider', { name: /^σ/ }), { target: { value: '0.5' } });
    expect(so(container, 'data-log-hop-ly')).toBeLessThan(l);
  });
  it('góc nhìn tối ưu: η sát ngưỡng (dao động tắt chậm) thì khuyên giảm η, không khuyên tăng', () => {
    const { container } = render(<HoiQuyBaGocNhin y={[1, 2, 4]} goc_nhin="toi-uu" />);
    fireEvent.input(screen.getByRole('slider', { name: /Tốc độ học/ }), { target: { value: '0.41' } });
    const p = container.querySelector('[data-trang-thai]')!;
    expect(p.getAttribute('data-trang-thai')).toBe('chua-xong');
    expect(p.textContent).not.toMatch(/tăng η/);
    expect(p.textContent).toMatch(/giảm η/);
  });
  it('góc nhìn xác suất: ba điểm thẳng hàng (RSS = 0) thì báo không có MLE của σ, log-hợp lý không thành NaN', () => {
    const { container } = render(<HoiQuyBaGocNhin y={[1, 2, 3]} goc_nhin="xac-suat" />);
    fireEvent.click(screen.getByRole('button', { name: /Đặt σ theo MLE/ }));
    expect(Number.isFinite(so(container, 'data-log-hop-ly'))).toBe(true);
    expect(so(container, 'data-sigma')).toBeGreaterThan(0);
    expect(container.textContent).toMatch(/không bị chặn/);
  });
  it('đổi y thì nghiệm đổi', () => {
    const { container } = render(<HoiQuyBaGocNhin y={[1, 2, 4]} />);
    fireEvent.keyDown(screen.getByRole('slider', { name: /Điểm 3/ }), { key: 'ArrowUp' });
    expect(so(container, 'data-a')).toBeGreaterThan(1.5);
  });
});
