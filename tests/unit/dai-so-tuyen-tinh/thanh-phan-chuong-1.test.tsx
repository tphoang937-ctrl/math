// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/preact';
import NhanMaTran from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/minh-hoa/NhanMaTran';
import KhuGauss from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/minh-hoa/KhuGauss';
import BienLuanThamSo from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/minh-hoa/BienLuanThamSo';

afterEach(() => cleanup());

const A = [
  [-1, 3, -2],
  [2, 0, 3],
];
const B = [
  [1, 3],
  [2, -1],
  [0, -5],
];

describe('NhanMaTran', () => {
  it('bấm một ô của AB thì hiện hàng của A nhân cột của B', () => {
    const { container } = render(<NhanMaTran A={A} B={B} />);
    fireEvent.click(screen.getByRole('button', { name: /ô hàng 2, cột 1 của AB/ }));
    expect(container.textContent).toContain('2·1 + 0·2 + 3·0 = 2');
    // hàng 2 của A và cột 1 của B được tô
    expect(container.querySelectorAll('[data-to="hang"]').length).toBe(3);
    expect(container.querySelectorAll('[data-to="cot"]').length).toBe(3);
  });
  it('đổi thứ tự sang BA: kết quả khác, cỡ khác', () => {
    const { container } = render(<NhanMaTran A={A} B={B} />);
    fireEvent.click(screen.getByRole('button', { name: /Đổi thứ tự/ }));
    expect(container.textContent).toContain('3×3');
    fireEvent.click(screen.getByRole('button', { name: /ô hàng 3, cột 3 của BA/ }));
    expect(container.textContent).toContain('0·(−2) + (−5)·3 = −15');
  });
  it('báo không nhân được khi cỡ không khớp', () => {
    const { container } = render(<NhanMaTran A={A} B={A} />);
    expect(container.textContent).toMatch(/không nhân được/i);
  });
});

describe('KhuGauss', () => {
  const he = [
    [2, 1, -1, 8],
    [-3, -1, 2, -11],
    [-2, 1, 2, -3],
  ];
  it('chạy từng bước, hiện phép biến đổi và kết luận nghiệm', () => {
    const { container } = render(<KhuGauss maTran={he} soCotHeSo={3} />);
    expect(container.textContent).toContain('Bước 0/');
    fireEvent.click(screen.getByRole('button', { name: /Bước tiếp/ }));
    expect(container.innerHTML).toContain('h_2 \\to h_2 + \\frac{3}{2}h_1');
    fireEvent.click(screen.getByRole('button', { name: /Tới cuối/ }));
    expect(container.textContent).toMatch(/nghiệm duy nhất/i);
    expect(container.textContent).toContain('x₁ = 2');
    expect(container.textContent).toContain('x₃ = −1');
  });
  it('chế độ tự làm: người học tự chọn phép biến đổi', () => {
    const { container } = render(<KhuGauss maTran={[[1, 2], [3, 4]]} />);
    fireEvent.click(screen.getByRole('button', { name: /Tự làm/ }));
    fireEvent.change(screen.getByLabelText('Phép biến đổi'), { target: { value: 'cong' } });
    fireEvent.change(screen.getByLabelText('Hàng được thay (i)'), { target: { value: '1' } });
    fireEvent.change(screen.getByLabelText('Hàng nguồn (j)'), { target: { value: '0' } });
    fireEvent.input(screen.getByLabelText('Hệ số k'), { target: { value: '-3' } });
    fireEvent.click(screen.getByRole('button', { name: /Áp dụng/ }));
    expect(container.innerHTML).toContain('h_2 \\to h_2 - 3h_1');
    const cells = [...container.querySelectorAll('[data-o]')].map((c) => c.textContent);
    expect(cells).toEqual(['1', '2', '0', '−2']);
    expect(container.textContent).toMatch(/đã ở dạng bậc thang/i);
  });
  it('chỉ đánh dấu phần tử trụ khi ma trận đã ở dạng bậc thang', () => {
    const { container } = render(<KhuGauss maTran={[[1, 1, 3], [1, -1, 1]]} soCotHeSo={2} />);
    expect(container.querySelectorAll('[data-to="truc"]').length).toBe(0);
    fireEvent.click(screen.getByRole('button', { name: /Tới cuối/ }));
    expect(container.querySelectorAll('[data-to="truc"]').length).toBe(2);
  });
  it('chế độ [A | I]: kết luận khả nghịch và đọc A⁻¹ ở nửa phải', () => {
    const { container } = render(<KhuGauss maTran={[[1, 2, 3, 1, 0, 0], [0, 1, 4, 0, 1, 0], [5, 6, 0, 0, 0, 1]]} soCotHeSo={3} rutGon />);
    fireEvent.click(screen.getByRole('button', { name: /Tới cuối/ }));
    expect(container.textContent).toMatch(/A khả nghịch/);
    const cells = [...container.querySelectorAll('[data-o]')].map((c) => c.textContent);
    expect(cells.slice(3, 6)).toEqual(['−24', '18', '5']);
  });
  it('chế độ [A | I] với A suy biến: báo không khả nghịch', () => {
    const { container } = render(<KhuGauss maTran={[[1, 2, 1, 0], [2, 4, 0, 1]]} soCotHeSo={2} rutGon />);
    fireEvent.click(screen.getByRole('button', { name: /Tới cuối/ }));
    expect(container.textContent).toMatch(/A không khả nghịch/);
  });
  it('hệ hai ẩn: vẽ mỗi phương trình thành một đường thẳng', () => {
    const { container } = render(<KhuGauss maTran={[[1, 1, 3], [1, -1, 1]]} soCotHeSo={2} />);
    expect(container.querySelector('svg[aria-label*="đường thẳng"]')).toBeTruthy();
  });
});

describe('BienLuanThamSo', () => {
  // Đề giữa kỳ 2023-2024, câu 3: det A = 5m − 4
  const he = [
    ['3', '-2', '2', '2'],
    ['1', '4', '-1', '5'],
    ['3', 'm', '1', '1'],
  ];
  it('m = 1: hạng A = hạng Ā = 3, nghiệm duy nhất', () => {
    const { container } = render(<BienLuanThamSo heSo={he} giaTriDau={1} />);
    expect(container.textContent).toMatch(/r\(A\) = 3/);
    expect(container.textContent).toMatch(/nghiệm duy nhất/i);
  });
  it('nhập chính xác m = 4/5: hệ vô nghiệm', () => {
    const { container } = render(<BienLuanThamSo heSo={he} giaTriDau={1} />);
    fireEvent.input(screen.getByLabelText(/Nhập m chính xác/), { target: { value: '4/5' } });
    expect(container.textContent).toMatch(/r\(A\) = 2/);
    expect(container.textContent).toMatch(/r\(Ā\) = 3/);
    expect(container.textContent).toMatch(/vô nghiệm/i);
  });
});
