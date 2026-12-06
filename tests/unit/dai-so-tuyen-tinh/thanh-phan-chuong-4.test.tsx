// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/preact';
import KiemTraTuyenTinh, { anhXa } from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/minh-hoa/KiemTraTuyenTinh';
import HatNhanAnh3D from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/minh-hoa/HatNhanAnh3D';
import MaTranTheoCoSo from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/minh-hoa/MaTranTheoCoSo';

afterEach(() => cleanup());

const attr = (c: Element, a: string) => c.querySelector(`[${a}]`)?.getAttribute(a);

describe('các ánh xạ mẫu (logic)', () => {
  it('tính đúng ảnh', () => {
    expect(anhXa('ma-tran', [1, 2])).toEqual([0, 3]);
    expect(anhXa('chieu', [3, 1])).toEqual([2, 2]);
    expect(anhXa('tinh-tien', [0, 0])).toEqual([1, -0.5]);
    expect(anhXa('binh-phuong', [2, 1])).toEqual([2, 1]);
    expect(anhXa('tri-tuyet-doi', [-2, 3])).toEqual([2, 3]);
  });
});

describe('KiemTraTuyenTinh', () => {
  it('ánh xạ cho bởi ma trận: cả hai đẳng thức đều đúng', () => {
    const { container } = render(<KiemTraTuyenTinh anh_xa="ma-tran" />);
    expect(attr(container, 'data-cong')).toBe('dung');
    expect(attr(container, 'data-nhan')).toBe('dung');
    expect(attr(container, 'data-ket-luan')).toBe('tuyen-tinh');
  });
  it('phép tịnh tiến: T(0) ≠ 0 và cộng tính bị vi phạm', () => {
    const { container } = render(<KiemTraTuyenTinh anh_xa="tinh-tien" />);
    expect(container.textContent).toMatch(/T\(0\) ≠ 0/);
    expect(attr(container, 'data-cong')).toBe('sai');
    expect(attr(container, 'data-ket-luan')).toBe('khong');
  });
  it('đổi ánh xạ bằng ô chọn', () => {
    const { container } = render(<KiemTraTuyenTinh anh_xa="ma-tran" />);
    fireEvent.change(screen.getByLabelText(/Ánh xạ T/), { target: { value: 'binh-phuong' } });
    expect(attr(container, 'data-ket-luan')).toBe('khong');
  });
});

describe('HatNhanAnh3D', () => {
  it('ma trận hạng 2: Ker là đường thẳng, Im là mặt phẳng, 1 + 2 = 3', () => {
    const { container } = render(<HatNhanAnh3D A={[[1, 0, 1], [0, 1, 1], [1, 1, 2]]} />);
    expect(attr(container, 'data-dim-ker')).toBe('1');
    expect(attr(container, 'data-dim-im')).toBe('2');
    expect(container.textContent).toMatch(/1 \+ 2 = 3/);
    expect(container.textContent).toMatch(/không đơn cấu/);
  });
  it('ma trận khả nghịch: đẳng cấu', () => {
    const { container } = render(<HatNhanAnh3D A={[[1, 0, 0], [0, 2, 0], [0, 0, 3]]} />);
    expect(attr(container, 'data-dim-ker')).toBe('0');
    expect(container.textContent).toMatch(/đẳng cấu/);
  });
  it('điểm thử ban đầu không nằm trong Ker (ảnh khác 0) với mọi ma trận mẫu', () => {
    for (const A of [
      [[1, 0, 1], [0, 1, 1], [1, 1, 2]],
      [[1, 2, 3], [2, 4, 6], [1, 2, 3]],
      [[1, 0, 0], [0, 1, 0], [0, 0, 0]],
    ] as [number, number, number][][]) {
      const { container } = render(<HatNhanAnh3D A={A} />);
      expect(attr(container, 'data-anh-thu')).not.toBe('0,0,0');
      cleanup();
    }
  });
  it('điểm thử chạy dọc x₀ + Ker thì ảnh không đổi', () => {
    const { container } = render(<HatNhanAnh3D A={[[1, 0, 1], [0, 1, 1], [1, 1, 2]]} />);
    const truoc = attr(container, 'data-anh-thu');
    fireEvent.input(screen.getByRole('slider', { name: /trượt dọc Ker/ }), { target: { value: '1.5' } });
    expect(attr(container, 'data-anh-thu')).toBe(truoc);
  });
  it('hai khung hình: miền xác định và miền ảnh', () => {
    const { container } = render(<HatNhanAnh3D A={[[1, 2, 3], [2, 4, 6], [1, 2, 3]]} />);
    expect(container.querySelectorAll('svg[role="img"]')).toHaveLength(2);
    expect(attr(container, 'data-dim-ker')).toBe('2');
  });
});

describe('MaTranTheoCoSo', () => {
  it('phép đối xứng qua đường y = x/2: theo cơ sở chính tắc và theo cơ sở thích hợp', () => {
    const { container } = render(<MaTranTheoCoSo anh_xa="doi-xung" b1={[2, 1]} b2={[-1, 2]} />);
    expect(attr(container, 'data-ma-tran-e')).toBe('3/5,4/5;4/5,-3/5');
    expect(attr(container, 'data-ma-tran-b')).toBe('1,0;0,-1');
    expect(container.textContent).toMatch(/ma trận chéo/);
  });
  it('cơ sở chưa thích hợp thì ma trận không chéo', () => {
    const { container } = render(<MaTranTheoCoSo anh_xa="chieu" b1={[1, 0]} b2={[0, 1]} />);
    expect(attr(container, 'data-ma-tran-b')).toBe('4/5,2/5;2/5,1/5');
  });
  it('nút chọn cơ sở thích hợp đưa ma trận về dạng chéo', () => {
    const { container } = render(<MaTranTheoCoSo anh_xa="co-gian" b1={[1, 0]} b2={[0, 1]} />);
    fireEvent.click(screen.getByRole('button', { name: /cơ sở thích hợp/ }));
    expect(attr(container, 'data-ma-tran-b')).toBe('2,0;0,3');
  });
  it('hai vectơ cùng phương: không phải cơ sở', () => {
    const { container } = render(<MaTranTheoCoSo anh_xa="chieu" b1={[1, 1]} b2={[2, 2]} />);
    expect(container.textContent).toMatch(/không phải cơ sở/);
  });
});
