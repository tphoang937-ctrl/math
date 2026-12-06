// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/preact';
import TichVoHuong from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/minh-hoa/TichVoHuong';
import GramSchmidt3D from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/minh-hoa/GramSchmidt3D';
import HoiQuyBinhPhuong from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/minh-hoa/HoiQuyBinhPhuong';
import ChieuMatPhang3D from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/minh-hoa/ChieuMatPhang3D';

afterEach(() => cleanup());

const thuocTinh = (c: Element, ten: string) => c.querySelector(`[${ten}]`)?.getAttribute(ten);

describe('TichVoHuong', () => {
  it('hiện tích vô hướng theo toạ độ, độ dài và góc nhọn', () => {
    const { container } = render(<TichVoHuong u={[4, 0]} v={[2, 3]} />);
    expect(thuocTinh(container, 'data-tvh')).toBe('8');
    expect(container.textContent).toContain('4·2 + 0·3 = 8');
    expect(container.textContent).toMatch(/‖u‖ = 4/);
    expect(container.textContent).toMatch(/góc nhọn/);
    // độ dài hình chiếu có dấu của v lên u: 8 / 4 = 2
    expect(thuocTinh(container, 'data-chieu')).toBe('2');
  });
  it('vuông góc khi tích vô hướng bằng 0', () => {
    const { container } = render(<TichVoHuong u={[2, 1]} v={[-1, 2]} />);
    expect(thuocTinh(container, 'data-tvh')).toBe('0');
    expect(container.textContent).toMatch(/vuông góc/);
    expect(container.textContent).toMatch(/90°/);
  });
  it('góc tù: hình chiếu có dấu âm', () => {
    const { container } = render(<TichVoHuong u={[2, 0]} v={[-1, 1]} />);
    expect(thuocTinh(container, 'data-tvh')).toBe('-2');
    expect(thuocTinh(container, 'data-chieu')).toBe('-1');
    expect(container.textContent).toMatch(/góc tù/);
    expect(container.textContent).toMatch(/135°/);
  });
  it('kéo đầu v bằng bàn phím thì số liệu cập nhật', () => {
    const { container } = render(<TichVoHuong u={[4, 0]} v={[2, 3]} />);
    fireEvent.keyDown(screen.getByRole('slider', { name: /Đầu vectơ v/ }), { key: 'ArrowRight' });
    expect(thuocTinh(container, 'data-tvh')).toBe('10');
  });
  it('Cauchy–Schwarz: |u·v| ≤ ‖u‖‖v‖, dấu bằng khi cùng phương', () => {
    const { container } = render(<TichVoHuong u={[1, 2]} v={[2, 4]} />);
    expect(container.textContent).toMatch(/cùng phương/);
    expect(thuocTinh(container, 'data-ti-so-cs')).toBe('1');
  });
  it('vectơ không: góc không xác định', () => {
    const { container } = render(<TichVoHuong u={[0, 0]} v={[2, 4]} />);
    expect(container.textContent).toMatch(/không xác định/);
  });
});

describe('GramSchmidt3D', () => {
  const he: [number, number, number][] = [
    [1, 1, 0],
    [1, 0, 1],
    [0, 1, 1],
  ];
  const sau = () => fireEvent.click(screen.getByRole('button', { name: /Bước sau/ }));
  it('bước 1: u₁ = v₁', () => {
    const { container } = render(<GramSchmidt3D he={he} />);
    expect(thuocTinh(container, 'data-buoc')).toBe('1');
    expect(thuocTinh(container, 'data-u')).toBe('1,1,0');
  });
  it('bước 2: trừ hình chiếu lên u₁, được u₂ vuông góc u₁', () => {
    const { container } = render(<GramSchmidt3D he={he} />);
    sau();
    expect(thuocTinh(container, 'data-buoc')).toBe('2');
    expect(thuocTinh(container, 'data-u')).toBe('1/2,−1/2,1');
    expect(thuocTinh(container, 'data-he-so')).toBe('1/2');
    expect(container.textContent).toMatch(/⟨u₂, u₁⟩ = 0/);
  });
  it('bước 3: trừ hình chiếu lên mặt phẳng span{u₁, u₂}', () => {
    const { container } = render(<GramSchmidt3D he={he} />);
    sau();
    sau();
    expect(thuocTinh(container, 'data-u')).toBe('−2/3,2/3,2/3');
    expect(thuocTinh(container, 'data-he-so')).toBe('1/2,1/3');
    expect(container.querySelectorAll('[data-mat-phang]')).toHaveLength(1);
  });
  it('bước cuối: chuẩn hoá, hiện bình phương độ dài', () => {
    const { container } = render(<GramSchmidt3D he={he} />);
    sau();
    sau();
    sau();
    expect(thuocTinh(container, 'data-buoc')).toBe('4');
    expect(thuocTinh(container, 'data-binh-phuong-chuan')).toBe('2,3/2,4/3');
    expect(screen.getByRole('button', { name: /Bước sau/ }).hasAttribute('disabled')).toBe(true);
  });
  it('vectơ phụ thuộc các vectơ trước thì bị bỏ, có giải thích', () => {
    const { container } = render(<GramSchmidt3D he={[[1, 0, 0], [2, 0, 0], [0, 1, 1]]} />);
    sau();
    expect(thuocTinh(container, 'data-u')).toBe('0,0,0');
    expect(container.textContent).toMatch(/phụ thuộc/);
  });
  it('sửa toạ độ thì quay về bước 1', () => {
    const { container } = render(<GramSchmidt3D he={he} />);
    sau();
    fireEvent.input(screen.getByLabelText('v₁, toạ độ x'), { target: { value: '2' } });
    expect(thuocTinh(container, 'data-buoc')).toBe('1');
    expect(thuocTinh(container, 'data-u')).toBe('2,1,0');
  });
});

describe('ChieuMatPhang3D', () => {
  it('giải phương trình chuẩn, hiện hình chiếu và phần sai số vuông góc', () => {
    const { container } = render(<ChieuMatPhang3D a1={[1, 1, 1]} a2={[0, 1, 2]} b={[6, 0, 0]} />);
    expect(thuocTinh(container, 'data-x-mu')).toBe('5,−3');
    expect(thuocTinh(container, 'data-p')).toBe('5,2,−1');
    expect(thuocTinh(container, 'data-e')).toBe('1,−2,1');
    expect(container.textContent).toMatch(/‖e‖² = 6/);
  });
  it('điểm thử trên mặt phẳng luôn xa b hơn (Pythagore)', () => {
    const { container } = render(<ChieuMatPhang3D a1={[1, 1, 1]} a2={[0, 1, 2]} b={[6, 0, 0]} />);
    expect(container.textContent).toMatch(/Điểm thử q/);
    const kc = Number(thuocTinh(container, 'data-kc-thu'));
    expect(kc).toBeGreaterThanOrEqual(6);
  });
  it('sửa b thành vectơ nằm trong mặt phẳng thì sai số bằng 0', () => {
    const { container } = render(<ChieuMatPhang3D a1={[1, 1, 1]} a2={[0, 1, 2]} b={[1, 2, 3]} />);
    expect(thuocTinh(container, 'data-e')).toBe('0,0,0');
    expect(container.textContent).toMatch(/nằm trong mặt phẳng/);
  });
  it('hai cột cùng phương: báo không xác định mặt phẳng', () => {
    const { container } = render(<ChieuMatPhang3D a1={[1, 1, 1]} a2={[2, 2, 2]} b={[1, 0, 0]} />);
    expect(container.textContent).toMatch(/cùng phương/);
  });
});

describe('HoiQuyBinhPhuong', () => {
  const ba: [number, number][] = [
    [0, 6],
    [1, 0],
    [2, 0],
  ];
  it('đường bình phương tối thiểu, tổng bình phương phần dư và R²', () => {
    const { container } = render(<HoiQuyBinhPhuong diem={ba} />);
    expect(thuocTinh(container, 'data-a')).toBe('5');
    expect(thuocTinh(container, 'data-b')).toBe('-3');
    expect(thuocTinh(container, 'data-sse')).toBe('6');
    expect(container.textContent).toMatch(/R² = 1 − SSE\/SST = 0,75/);
  });
  it('phần dư trực giao với cột 1 và cột x (phương trình chuẩn)', () => {
    const { container } = render(<HoiQuyBinhPhuong diem={ba} />);
    expect(thuocTinh(container, 'data-tong-du')).toBe('0');
    expect(thuocTinh(container, 'data-tong-x-du')).toBe('0');
  });
  it('kéo một điểm thì đường hồi quy cập nhật', () => {
    const { container } = render(<HoiQuyBinhPhuong diem={ba} />);
    fireEvent.keyDown(screen.getByRole('slider', { name: /Điểm dữ liệu 3/ }), { key: 'ArrowUp' });
    expect(thuocTinh(container, 'data-b')).not.toBe('-3');
    expect(thuocTinh(container, 'data-tong-du')).toBe('0');
  });
  it('tự chỉnh đường thẳng: tổng bình phương không nhỏ hơn của đường tối ưu', () => {
    const { container } = render(<HoiQuyBinhPhuong diem={ba} />);
    fireEvent.click(screen.getByLabelText(/Tự chỉnh đường thẳng/));
    fireEvent.input(screen.getByRole('slider', { name: /Hệ số góc/ }), { target: { value: '-2' } });
    const tu = Number(thuocTinh(container, 'data-sse-tu-chinh'));
    expect(tu).toBeGreaterThan(6);
    fireEvent.click(screen.getByRole('button', { name: /Đặt về đường tối ưu/ }));
    expect(thuocTinh(container, 'data-sse-tu-chinh')).toBe('6');
  });
  it('mọi điểm cùng hoành độ: đường hồi quy không xác định', () => {
    const { container } = render(<HoiQuyBinhPhuong diem={[[1, 1], [1, 2], [1, 4]]} />);
    expect(container.textContent).toMatch(/không xác định/);
  });
  it('thêm và bớt điểm', () => {
    const { container } = render(<HoiQuyBinhPhuong diem={ba} />);
    fireEvent.click(screen.getByRole('button', { name: /Thêm điểm/ }));
    expect(screen.getAllByRole('slider', { name: /Điểm dữ liệu/ })).toHaveLength(4);
    fireEvent.click(screen.getByRole('button', { name: /Bớt điểm/ }));
    expect(screen.getAllByRole('slider', { name: /Điểm dữ liệu/ })).toHaveLength(3);
    expect(thuocTinh(container, 'data-a')).toBe('5');
  });
});
