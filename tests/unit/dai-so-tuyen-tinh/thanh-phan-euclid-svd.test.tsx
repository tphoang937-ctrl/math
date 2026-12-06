// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/preact';
import DuongMucDangToanPhuong from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/minh-hoa/DuongMucDangToanPhuong';
import SvdHinhHoc from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/minh-hoa/SvdHinhHoc';
import XapXiHangThap from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/minh-hoa/XapXiHangThap';
import PcaDamDiem from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/minh-hoa/PcaDamDiem';

afterEach(() => cleanup());

const thuocTinh = (c: Element, ten: string) => c.querySelector(`[${ten}]`)?.getAttribute(ten) ?? null;
const so = (c: Element, ten: string) => Number(thuocTinh(c, ten));

describe('DuongMucDangToanPhuong', () => {
  it('xác định dương: đường mức là elip, hiện hai trị riêng', () => {
    const { container } = render(<DuongMucDangToanPhuong a={2} b={1} c={2} />);
    expect(thuocTinh(container, 'data-loai')).toBe('xac-dinh-duong');
    expect(container.textContent).toMatch(/elip/);
    expect(container.textContent).toMatch(/λ₁ = 3/);
    expect(container.textContent).toMatch(/λ₂ = 1/);
  });
  it('không xác định: đường mức là hypebol', () => {
    const { container } = render(<DuongMucDangToanPhuong a={1} b={2} c={1} />);
    expect(thuocTinh(container, 'data-loai')).toBe('khong-xac-dinh');
    expect(container.textContent).toMatch(/hypebol/);
  });
  it('nửa xác định dương: cặp đường thẳng song song', () => {
    const { container } = render(<DuongMucDangToanPhuong a={1} b={1} c={1} />);
    expect(thuocTinh(container, 'data-loai')).toBe('nua-xac-dinh-duong');
    expect(container.textContent).toMatch(/hai đường thẳng song song/);
  });
  it('kéo điểm x: Q(x) cập nhật, khớp với λ₁y₁² + λ₂y₂²', () => {
    const { container } = render(<DuongMucDangToanPhuong a={2} b={1} c={2} />);
    expect(so(container, 'data-q')).toBeCloseTo(2);
    fireEvent.keyDown(screen.getByRole('slider', { name: /Điểm x/ }), { key: 'ArrowRight' });
    // x = (1,25; 0): Q = 2·1,5625 = 3,125
    expect(so(container, 'data-q')).toBeCloseTo(3.125);
    expect(so(container, 'data-q-chinh')).toBeCloseTo(3.125);
  });
  it('trên đường tròn đơn vị: λ₂ ≤ Q(x) ≤ λ₁, lớn nhất tại q₁', () => {
    const { container } = render(<DuongMucDangToanPhuong a={2} b={1} c={2} />);
    fireEvent.click(screen.getByLabelText(/đường tròn đơn vị/));
    const q = so(container, 'data-q');
    expect(q).toBeGreaterThanOrEqual(1 - 1e-9);
    expect(q).toBeLessThanOrEqual(3 + 1e-9);
    expect(container.textContent).toMatch(/λ₂ ≤ Q\(x\) ≤ λ₁/);
    fireEvent.click(screen.getByRole('button', { name: /Đặt x = q₁/ }));
    expect(so(container, 'data-q')).toBeCloseTo(3);
    fireEvent.click(screen.getByRole('button', { name: /Đặt x = q₂/ }));
    expect(so(container, 'data-q')).toBeCloseTo(1);
  });
});

describe('SvdHinhHoc', () => {
  it('hiện giá trị kỳ dị của ma trận cho trước', () => {
    const { container } = render(<SvdHinhHoc m={[[3, 0], [4, 5]]} />);
    expect(so(container, 'data-sigma1')).toBeCloseTo(3 * Math.sqrt(5), 2);
    expect(so(container, 'data-sigma2')).toBeCloseTo(Math.sqrt(5), 2);
  });
  it('nhảy qua ba bước: quay Vᵀ, co giãn Σ, quay U', () => {
    const { container } = render(<SvdHinhHoc m={[[3, 0], [4, 5]]} />);
    expect(thuocTinh(container, 'data-buoc')).toBe('0');
    fireEvent.click(screen.getByRole('button', { name: /Bước kế/ }));
    expect(thuocTinh(container, 'data-buoc')).toBe('1');
    expect(container.textContent).toMatch(/quay/);
    fireEvent.click(screen.getByRole('button', { name: /Bước kế/ }));
    expect(container.textContent).toMatch(/co giãn/);
    fireEvent.click(screen.getByRole('button', { name: /Bước kế/ }));
    expect(thuocTinh(container, 'data-buoc')).toBe('3');
    expect(container.textContent).toMatch(/elip với bán trục σ₁/);
  });
  it('kéo cột 1 thì phân tích được tính lại', () => {
    const { container } = render(<SvdHinhHoc m={[[1, 0], [0, 1]]} />);
    expect(so(container, 'data-sigma1')).toBeCloseTo(1);
    fireEvent.keyDown(screen.getByRole('slider', { name: /cột 1/ }), { key: 'ArrowRight' });
    expect(so(container, 'data-sigma1')).toBeCloseTo(1.5);
  });
  it('định thức âm: nói rõ U có thêm một phép lật', () => {
    const { container } = render(<SvdHinhHoc m={[[1, 2], [2, 1]]} />);
    expect(container.textContent).toMatch(/lật/);
  });
});

describe('XapXiHangThap', () => {
  it('k = 1 trên ma trận 2×3: sai số tương đối 3/√34 ≈ 51,4%', () => {
    const { container } = render(<XapXiHangThap anh={[[3, 2, 2], [2, 3, -2]]} k={1} />);
    expect(thuocTinh(container, 'data-k')).toBe('1');
    expect(so(container, 'data-sai-so')).toBeCloseTo(3 / Math.sqrt(34), 3);
    expect(container.textContent).toMatch(/51,4/);
  });
  it('tăng k tới hạng thì tái tạo đúng (sai số 0)', () => {
    const { container } = render(<XapXiHangThap anh={[[3, 2, 2], [2, 3, -2]]} k={1} />);
    const k = screen.getByRole('slider', { name: /k/ });
    fireEvent.input(k, { target: { value: '2' } });
    expect(thuocTinh(container, 'data-k')).toBe('2');
    expect(so(container, 'data-sai-so')).toBeCloseTo(0, 6);
  });
  it('ảnh mặc định: đếm số cần lưu k(m + n + 1) so với mn', () => {
    const { container } = render(<XapXiHangThap k={2} />);
    const m = so(container, 'data-m');
    const n = so(container, 'data-n');
    expect(so(container, 'data-luu')).toBe(2 * (m + n + 1));
    expect(container.textContent).toContain(String(m * n));
  });
});

describe('PcaDamDiem', () => {
  const diem: [number, number][] = [
    [1, 2],
    [2, 3],
    [3, 3],
    [4, 5],
    [5, 7],
  ];
  it('hiện tâm, phương sai theo thành phần chính và tỉ lệ giải thích', () => {
    const { container } = render(<PcaDamDiem diem={diem} />);
    const l1 = so(container, 'data-lambda1');
    expect(l1).toBeGreaterThan(6);
    expect(so(container, 'data-ti-le')).toBeCloseTo(l1 / 6.5, 3);
    expect(container.textContent).toMatch(/\(3; 4\)/);
  });
  it('hướng tự chọn w luôn cho phương sai không vượt λ₁; nút đặt w theo PC1', () => {
    const { container } = render(<PcaDamDiem diem={diem} />);
    const l1 = so(container, 'data-lambda1');
    fireEvent.input(screen.getByRole('slider', { name: /Góc của w/ }), { target: { value: '120' } });
    expect(so(container, 'data-pv-w')).toBeLessThan(l1);
    fireEvent.click(screen.getByRole('button', { name: /Đặt w theo thành phần chính/ }));
    expect(so(container, 'data-pv-w')).toBeCloseTo(l1, 3);
  });
  it('kéo một điểm thì tâm thay đổi', () => {
    const { container } = render(<PcaDamDiem diem={diem} />);
    fireEvent.keyDown(screen.getByRole('slider', { name: /Điểm 1/ }), { key: 'ArrowRight' });
    expect(container.textContent).not.toMatch(/\(3; 4\)/);
  });
});
